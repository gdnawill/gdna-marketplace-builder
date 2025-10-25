const fs = require('fs-extra');
const { execSync } = require('child_process');
const chalk = require('chalk');

module.exports = async function deploy(options = {}) {
  const configFile = options.config || 'marketplace.config.json';
  const environment = options.env || 'prod';
  const dryRun = options.dryRun || false;

  try {
    console.log(chalk.blue(`🚀 ${dryRun ? 'Dry run' : 'Deploying'} to ${environment}...`));

    // Read configuration
    if (!await fs.pathExists(configFile)) {
      throw new Error(`Configuration file not found: ${configFile}`);
    }

    const config = await fs.readJson(configFile);

    // Check if AWS CLI is available
    try {
      execSync('aws --version', { stdio: 'ignore' });
    } catch (error) {
      throw new Error('AWS CLI not found. Please install and configure AWS CLI.');
    }

    // Check AWS credentials
    try {
      execSync('aws sts get-caller-identity', { stdio: 'ignore' });
      console.log(chalk.green('✓ AWS credentials verified'));
    } catch (error) {
      throw new Error('AWS credentials not configured. Run "aws configure" first.');
    }

    // Generate pages first
    const generator = require('./generator');
    await generator({ config: configFile, output: 'dist' });

    // Get deployment configuration
    const deployment = config.deployment || {};
    const region = deployment.region || 'us-east-1';

    console.log(chalk.gray(`Region: ${region}`));
    console.log(chalk.gray(`Products: ${Object.keys(config.products).join(', ')}`));

    if (dryRun) {
      console.log(chalk.yellow('\n📋 Dry run - would perform these actions:'));
      
      // List files that would be uploaded
      const distFiles = await fs.readdir('dist');
      const htmlFiles = distFiles.filter(f => f.endsWith('.html'));
      
      htmlFiles.forEach(file => {
        console.log(chalk.gray(`  • Upload ${file} to S3`));
      });

      console.log(chalk.gray('  • Invalidate CloudFront cache'));
      console.log(chalk.yellow('\nRun without --dry-run to actually deploy.'));
      return;
    }

    // Actual deployment
    console.log(chalk.blue('\n📦 Uploading files...'));

    // Check if S3 buckets are configured
    if (!deployment.s3Buckets) {
      console.log(chalk.yellow('⚠️  No S3 buckets configured in deployment settings.'));
      console.log(chalk.gray('Add s3Buckets configuration to enable automatic deployment.'));
      console.log(chalk.gray('Example:'));
      console.log(chalk.gray('  "deployment": {'));
      console.log(chalk.gray('    "s3Buckets": {'));
      console.log(chalk.gray('      "product-name": "your-s3-bucket-name"'));
      console.log(chalk.gray('    }'));
      console.log(chalk.gray('  }'));
      return;
    }

    // Upload each product page to its S3 bucket
    for (const [productKey, bucketName] of Object.entries(deployment.s3Buckets)) {
      const htmlFile = `${productKey}.html`;
      const filePath = `dist/${htmlFile}`;

      if (await fs.pathExists(filePath)) {
        console.log(chalk.gray(`  Uploading ${htmlFile} to s3://${bucketName}/`));
        
        try {
          execSync(`aws s3 cp ${filePath} s3://${bucketName}/index.html --region ${region}`, {
            stdio: 'inherit'
          });
          console.log(chalk.green(`  ✓ Uploaded ${htmlFile}`));
        } catch (error) {
          console.error(chalk.red(`  ❌ Failed to upload ${htmlFile}:`, error.message));
        }
      } else {
        console.log(chalk.yellow(`  ⚠️  File not found: ${htmlFile}`));
      }
    }

    // Invalidate CloudFront cache if configured
    if (deployment.cloudFrontDistributions) {
      console.log(chalk.blue('\n🔄 Invalidating CloudFront cache...'));
      
      for (const [productKey, distributionId] of Object.entries(deployment.cloudFrontDistributions)) {
        try {
          console.log(chalk.gray(`  Invalidating ${productKey} (${distributionId})`));
          execSync(`aws cloudfront create-invalidation --distribution-id ${distributionId} --paths "/*" --region ${region}`, {
            stdio: 'inherit'
          });
          console.log(chalk.green(`  ✓ Invalidated ${productKey}`));
        } catch (error) {
          console.error(chalk.red(`  ❌ Failed to invalidate ${productKey}:`, error.message));
        }
      }
    }

    console.log(chalk.green('\n🎉 Deployment complete!'));

  } catch (error) {
    console.error(chalk.red('❌ Deployment failed:'), error.message);
    process.exit(1);
  }
};