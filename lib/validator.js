const fs = require('fs-extra');
const chalk = require('chalk');

module.exports = async function validate(options = {}) {
  const configFile = options.config || 'marketplace.config.json';
  let isValid = true;
  const errors = [];
  const warnings = [];

  try {
    console.log(chalk.blue('🔍 Validating marketplace configuration...'));

    // Check if config file exists
    if (!await fs.pathExists(configFile)) {
      errors.push(`Configuration file not found: ${configFile}`);
      isValid = false;
    } else {
      // Read and validate configuration
      const config = await fs.readJson(configFile);

      // Validate required fields
      if (!config.name) {
        errors.push('Missing required field: name');
        isValid = false;
      }

      if (!config.products || Object.keys(config.products).length === 0) {
        errors.push('No products defined in configuration');
        isValid = false;
      } else {
        // Validate each product
        for (const [productKey, product] of Object.entries(config.products)) {
          const productErrors = [];

          if (!product.name) productErrors.push('Missing product name');
          if (!product.description) productErrors.push('Missing product description');
          if (!product.productCode) productErrors.push('Missing AWS product code');
          if (!product.features || !Array.isArray(product.features)) {
            productErrors.push('Missing or invalid features array');
          } else if (product.features.length === 0) {
            warnings.push(`Product ${productKey} has no features defined`);
          }

          // Validate features
          if (product.features) {
            product.features.forEach((feature, index) => {
              if (!feature.icon) productErrors.push(`Feature ${index + 1} missing icon`);
              if (!feature.title) productErrors.push(`Feature ${index + 1} missing title`);
              if (!feature.description) productErrors.push(`Feature ${index + 1} missing description`);
            });
          }

          if (productErrors.length > 0) {
            errors.push(`Product "${productKey}": ${productErrors.join(', ')}`);
            isValid = false;
          }
        }
      }

      // Validate deployment configuration
      if (config.deployment) {
        if (config.deployment.region && !/^[a-z]{2}-[a-z]+-\d+$/.test(config.deployment.region)) {
          warnings.push('Invalid AWS region format in deployment configuration');
        }
      }
    }

    // Check template file
    const templatePath = require('path').join(__dirname, '../templates/landing-page.mustache');
    if (!await fs.pathExists(templatePath)) {
      errors.push('Template file not found: landing-page.mustache');
      isValid = false;
    }

    // Display results
    console.log();
    
    if (errors.length > 0) {
      console.log(chalk.red('❌ Validation Errors:'));
      errors.forEach(error => console.log(chalk.red(`  • ${error}`)));
      console.log();
    }

    if (warnings.length > 0) {
      console.log(chalk.yellow('⚠️  Warnings:'));
      warnings.forEach(warning => console.log(chalk.yellow(`  • ${warning}`)));
      console.log();
    }

    if (isValid) {
      console.log(chalk.green('✅ Configuration is valid!'));
      if (warnings.length === 0) {
        console.log(chalk.gray('No issues found.'));
      }
    } else {
      console.log(chalk.red('❌ Configuration has errors that must be fixed.'));
      process.exit(1);
    }

  } catch (error) {
    console.error(chalk.red('❌ Validation failed:'), error.message);
    process.exit(1);
  }
};