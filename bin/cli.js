#!/usr/bin/env node

const { Command } = require('commander');
const chalk = require('chalk');
const path = require('path');

const program = new Command();

program
  .name('marketplace-builder')
  .description('GDNA Marketplace Builder - Create professional AWS Marketplace landing pages')
  .version('1.0.0');

program
  .command('init [project-name]')
  .description('Initialize a new marketplace project')
  .option('-t, --template <template>', 'Template to use (default, saas, enterprise)', 'default')
  .action((projectName, options) => {
    require('../lib/init')(projectName, options);
  });

program
  .command('generate')
  .description('Generate landing pages from templates')
  .option('-c, --config <file>', 'Configuration file', 'marketplace.config.json')
  .option('-o, --output <dir>', 'Output directory', 'dist')
  .action((options) => {
    require('../lib/generator')(options);
  });

program
  .command('build')
  .description('Build the complete marketplace deployment')
  .option('-c, --config <file>', 'Configuration file', 'marketplace.config.json')
  .option('-e, --env <environment>', 'Environment (dev, staging, prod)', 'dev')
  .action((options) => {
    require('../lib/builder')(options);
  });

program
  .command('deploy')
  .description('Deploy to AWS')
  .option('-c, --config <file>', 'Configuration file', 'marketplace.config.json')
  .option('-e, --env <environment>', 'Environment (dev, staging, prod)', 'prod')
  .option('--dry-run', 'Show what would be deployed without actually deploying')
  .action((options) => {
    require('../lib/deployer')(options);
  });

program
  .command('dev')
  .description('Start development server with hot reload')
  .option('-p, --port <port>', 'Port to run on', '3000')
  .option('-c, --config <file>', 'Configuration file', 'marketplace.config.json')
  .action((options) => {
    require('../lib/dev-server')(options);
  });

program
  .command('validate')
  .description('Validate configuration and templates')
  .option('-c, --config <file>', 'Configuration file', 'marketplace.config.json')
  .action((options) => {
    require('../lib/validator')(options);
  });

// Error handling
program.on('command:*', () => {
  console.error(chalk.red(`Invalid command: ${program.args.join(' ')}`));
  console.log(chalk.yellow('See --help for a list of available commands.'));
  process.exit(1);
});

program.parse();