const fs = require('fs-extra');
const path = require('path');
const chalk = require('chalk');
const generator = require('./generator');

module.exports = async function build(options = {}) {
  const configFile = options.config || 'marketplace.config.json';
  const environment = options.env || 'dev';

  try {
    console.log(chalk.blue(`🏗️  Building marketplace deployment for ${environment}...`));

    // Generate landing pages
    await generator({ config: configFile, output: 'dist' });

    // Read configuration for deployment assets
    const config = await fs.readJson(configFile);

    // Create deployment package structure
    const deployDir = path.join('dist', 'deployment');
    await fs.ensureDir(deployDir);

    // Copy CloudFormation templates if they exist
    const templateFiles = ['cloudformation.yaml', 'infrastructure.yaml', 'aws-template.yaml'];
    for (const templateFile of templateFiles) {
      if (await fs.pathExists(templateFile)) {
        await fs.copy(templateFile, path.join(deployDir, templateFile));
        console.log(chalk.green(`  ✓ Copied ${templateFile}`));
      }
    }

    // Create deployment configuration
    const deployConfig = {
      environment,
      timestamp: new Date().toISOString(),
      products: Object.keys(config.products || {}),
      region: config.deployment?.region || 'us-east-1'
    };

    await fs.writeJson(path.join(deployDir, 'deploy-config.json'), deployConfig, { spaces: 2 });

    // Create deployment script
    const deployScript = `#!/bin/bash
# Auto-generated deployment script
set -e

echo "🚀 Deploying ${config.name} to ${environment}"

# Upload HTML files to S3
for file in *.html; do
  if [ -f "$file" ]; then
    echo "Uploading $file..."
    # aws s3 cp "$file" s3://your-bucket-name/
  fi
done

echo "✅ Deployment complete!"
`;

    await fs.writeFile(path.join(deployDir, 'deploy.sh'), deployScript);
    await fs.chmod(path.join(deployDir, 'deploy.sh'), '755');

    console.log(chalk.green(`\n🎉 Build complete!`));
    console.log(chalk.gray(`Output: ${path.resolve('dist')}`));
    console.log(chalk.gray(`Deployment assets: ${path.resolve(deployDir)}`));

  } catch (error) {
    console.error(chalk.red('❌ Build failed:'), error.message);
    process.exit(1);
  }
};