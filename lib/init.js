const fs = require('fs-extra');
const path = require('path');
const inquirer = require('inquirer');
const chalk = require('chalk');

module.exports = async function init(projectName, options = {}) {
  try {
    // Get project name if not provided
    if (!projectName) {
      const answers = await inquirer.prompt([
        {
          type: 'input',
          name: 'projectName',
          message: 'What is your project name?',
          default: 'my-marketplace-project',
          validate: (input) => input.trim().length > 0 || 'Project name is required'
        }
      ]);
      projectName = answers.projectName;
    }

    const projectDir = path.resolve(projectName);

    // Check if directory already exists
    if (await fs.pathExists(projectDir)) {
      const { overwrite } = await inquirer.prompt([
        {
          type: 'confirm',
          name: 'overwrite',
          message: `Directory ${projectName} already exists. Overwrite?`,
          default: false
        }
      ]);

      if (!overwrite) {
        console.log(chalk.yellow('Initialization cancelled.'));
        return;
      }

      await fs.remove(projectDir);
    }

    console.log(chalk.blue(`🚀 Initializing marketplace project: ${projectName}`));

    // Create project directory
    await fs.ensureDir(projectDir);

    // Create basic configuration
    const config = {
      name: projectName,
      version: "1.0.0",
      description: `AWS Marketplace landing pages for ${projectName}`,
      products: {
        "main-product": {
          name: "Your Product Name",
          description: "Professional description of your product and its key benefits",
          productCode: "YOUR_AWS_PRODUCT_CODE",
          apiEndpoint: "/api/register",
          brandColor: "#3182ce",
          gradient: "linear-gradient(135deg, #1a202c 0%, #2d3748 50%, #4a5568 100%)",
          features: [
            {
              icon: "🚀",
              title: "Fast Setup",
              description: "Get started in minutes, not hours"
            },
            {
              icon: "🔒",
              title: "Enterprise Security",
              description: "Bank-grade security and compliance"
            },
            {
              icon: "📈",
              title: "Scalable",
              description: "Grows with your business needs"
            }
          ]
        }
      },
      deployment: {
        region: "us-east-1",
        environment: "production"
      }
    };

    // Write configuration file
    await fs.writeJson(path.join(projectDir, 'marketplace.config.json'), config, { spaces: 2 });

    // Create package.json
    const packageJson = {
      name: projectName,
      version: "1.0.0",
      description: `AWS Marketplace landing pages for ${projectName}`,
      scripts: {
        "generate": "marketplace-builder generate",
        "build": "marketplace-builder build",
        "deploy": "marketplace-builder deploy",
        "dev": "marketplace-builder dev",
        "validate": "marketplace-builder validate"
      },
      devDependencies: {
        "@gdna/marketplace-builder": "^1.0.0"
      }
    };

    await fs.writeJson(path.join(projectDir, 'package.json'), packageJson, { spaces: 2 });

    // Create README
    const readme = `# ${projectName}

AWS Marketplace landing pages built with GDNA Marketplace Builder.

## Quick Start

\`\`\`bash
# Install dependencies
npm install

# Generate landing pages
npm run generate

# Start development server
npm run dev

# Build for production
npm run build

# Deploy to AWS
npm run deploy
\`\`\`

## Configuration

Edit \`marketplace.config.json\` to customize your products and settings.

## Commands

- \`npm run generate\` - Generate HTML pages from templates
- \`npm run build\` - Build complete deployment package
- \`npm run deploy\` - Deploy to AWS
- \`npm run dev\` - Start development server with hot reload
- \`npm run validate\` - Validate configuration

## Documentation

Visit [GDNA Marketplace Builder](https://github.com/gdnawill/gdna-marketplace-builder) for full documentation.
`;

    await fs.writeFile(path.join(projectDir, 'README.md'), readme);

    // Create .gitignore
    const gitignore = `node_modules/
dist/
.env
.env.local
*.log
.DS_Store
aws-exports.js
cdk.out/
`;

    await fs.writeFile(path.join(projectDir, '.gitignore'), gitignore);

    console.log(chalk.green(`\n🎉 Successfully initialized ${projectName}!`));
    console.log(chalk.gray('\nNext steps:'));
    console.log(chalk.gray(`  cd ${projectName}`));
    console.log(chalk.gray('  npm install'));
    console.log(chalk.gray('  npm run generate'));
    console.log(chalk.gray('\nEdit marketplace.config.json to customize your products.'));

  } catch (error) {
    console.error(chalk.red('❌ Initialization failed:'), error.message);
    process.exit(1);
  }
};