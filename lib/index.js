// Main entry point for the GDNA Marketplace Builder
module.exports = {
  init: require('./init'),
  generate: require('./generator'),
  build: require('./builder'),
  deploy: require('./deployer'),
  validate: require('./validator'),
  devServer: require('./dev-server')
};