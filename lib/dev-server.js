const express = require('express');
const path = require('path');
const fs = require('fs-extra');
const chokidar = require('chokidar');
const chalk = require('chalk');
const generator = require('./generator');

module.exports = async function devServer(options = {}) {
  const port = options.port || 3000;
  const configFile = options.config || 'marketplace.config.json';

  const app = express();

  // Serve static files from dist directory
  app.use(express.static('dist'));

  // API endpoint for testing registration
  app.use(express.json());
  app.post('/api/register', (req, res) => {
    console.log(chalk.blue('📝 Registration attempt:'), req.body);
    
    // Simulate registration processing
    setTimeout(() => {
      res.json({ 
        success: true, 
        message: 'Registration successful (dev mode)',
        data: req.body 
      });
    }, 1000);
  });

  // Catch-all handler for SPA routing
  app.get('*', (req, res) => {
    const requestedFile = req.path.slice(1) || 'index.html';
    const filePath = path.join('dist', requestedFile);
    
    if (fs.existsSync(filePath)) {
      res.sendFile(path.resolve(filePath));
    } else {
      res.status(404).send(`
        <h1>404 - Page Not Found</h1>
        <p>Available pages:</p>
        <ul>
          ${fs.readdirSync('dist')
            .filter(f => f.endsWith('.html'))
            .map(f => `<li><a href="/${f}">${f}</a></li>`)
            .join('')}
        </ul>
      `);
    }
  });

  // Initial generation
  try {
    await generator({ config: configFile, output: 'dist' });
  } catch (error) {
    console.error(chalk.red('❌ Initial generation failed:'), error.message);
  }

  // Watch for changes
  const watcher = chokidar.watch([configFile, 'templates/**/*'], {
    ignored: /node_modules/,
    persistent: true
  });

  watcher.on('change', async (filePath) => {
    console.log(chalk.yellow(`📁 File changed: ${filePath}`));
    try {
      await generator({ config: configFile, output: 'dist' });
      console.log(chalk.green('🔄 Pages regenerated'));
    } catch (error) {
      console.error(chalk.red('❌ Regeneration failed:'), error.message);
    }
  });

  // Start server
  app.listen(port, () => {
    console.log(chalk.green(`🚀 Development server running at http://localhost:${port}`));
    console.log(chalk.gray(`Watching: ${configFile}, templates/`));
    console.log(chalk.gray('Press Ctrl+C to stop'));
  });

  // Graceful shutdown
  process.on('SIGINT', () => {
    console.log(chalk.yellow('\n👋 Shutting down development server...'));
    watcher.close();
    process.exit(0);
  });
};