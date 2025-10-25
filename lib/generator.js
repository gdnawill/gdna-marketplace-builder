const fs = require('fs-extra');
const path = require('path');
const Mustache = require('mustache');
const chalk = require('chalk');

module.exports = async function generate(options = {}) {
  const configFile = options.config || 'marketplace.config.json';
  const outputDir = options.output || 'dist';

  try {
    console.log(chalk.blue('🚀 Generating marketplace landing pages...'));

    // Read configuration
    if (!await fs.pathExists(configFile)) {
      throw new Error(`Configuration file not found: ${configFile}`);
    }

    const config = await fs.readJson(configFile);
    
    // Ensure output directory exists
    await fs.ensureDir(outputDir);

    // Read template
    const templatePath = path.join(__dirname, '../templates/landing-page.mustache');
    if (!await fs.pathExists(templatePath)) {
      throw new Error(`Template not found: ${templatePath}`);
    }

    const template = await fs.readFile(templatePath, 'utf8');

    // Generate pages for each product
    const products = config.products || {};
    const generatedFiles = [];

    for (const [productKey, product] of Object.entries(products)) {
      console.log(chalk.gray(`  Generating ${productKey}...`));

      // Generate features HTML
      const featuresHtml = (product.features || []).map(feature => `
        <div class="feature">
          <div class="feature-icon">${feature.icon}</div>
          <div class="feature-text">
            <h3>${feature.title}</h3>
            <p>${feature.description}</p>
          </div>
        </div>`).join('');

      // Prepare template data
      const templateData = {
        LISTING_NAME: product.name,
        LISTING_DESCRIPTION: product.description,
        FEATURES: featuresHtml,
        PRODUCT_CODE: product.productCode,
        API_ENDPOINT: product.apiEndpoint || '/api/register',
        BRAND_COLOR: product.brandColor || '#3182ce',
        GRADIENT: product.gradient || 'linear-gradient(135deg, #1a202c 0%, #2d3748 50%, #4a5568 100%)'
      };

      // Render template
      const renderedHtml = Mustache.render(template, templateData);

      // Write output file
      const outputFile = path.join(outputDir, `${productKey}.html`);
      await fs.writeFile(outputFile, renderedHtml);
      generatedFiles.push(outputFile);

      console.log(chalk.green(`  ✓ Generated ${outputFile}`));
    }

    console.log(chalk.green(`\n🎉 Successfully generated ${generatedFiles.length} landing pages!`));
    console.log(chalk.gray(`Output directory: ${path.resolve(outputDir)}`));

    return generatedFiles;

  } catch (error) {
    console.error(chalk.red('❌ Generation failed:'), error.message);
    process.exit(1);
  }
};