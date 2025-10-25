# 🚀 GDNA Marketplace Builder

**Professional AWS Marketplace landing page generator** - Create beautiful, responsive SaaS landing pages with ease.

## ✨ Features

- 🎨 **Professional Templates** - Beautiful, responsive designs
- ⚡ **Fast Generation** - Generate multiple product pages instantly  
- 🔧 **Easy Configuration** - JSON-based configuration
- 🚀 **AWS Ready** - Built for AWS Marketplace integration
- 🔄 **Hot Reload** - Development server with live updates
- 📦 **NPM Package** - Easy installation and deployment
- 🎯 **Template System** - Mustache-based templating

## 🚀 Quick Start

### Global Installation
```bash
npm install -g @gdna/marketplace-builder
```

### Create New Project
```bash
marketplace-builder init my-marketplace-project
cd my-marketplace-project
npm install
```

### Generate Pages
```bash
npm run generate
```

### Development Server
```bash
npm run dev
```

## 📁 Project Structure

```
my-marketplace-project/
├── marketplace.config.json    # Product configuration
├── package.json              # Project dependencies
├── dist/                     # Generated HTML files
└── README.md                 # Project documentation
```

## ⚙️ Configuration

Edit `marketplace.config.json` to customize your products:

```json
{
  "name": "my-marketplace-project",
  "products": {
    "main-product": {
      "name": "Your Product Name",
      "description": "Professional description of your product",
      "productCode": "YOUR_AWS_PRODUCT_CODE",
      "apiEndpoint": "/api/register",
      "brandColor": "#3182ce",
      "gradient": "linear-gradient(135deg, #1a202c 0%, #2d3748 50%, #4a5568 100%)",
      "features": [
        {
          "icon": "🚀",
          "title": "Fast Setup", 
          "description": "Get started in minutes"
        }
      ]
    }
  }
}
```

## 🛠 Commands

### CLI Commands
```bash
marketplace-builder init [project-name]    # Initialize new project
marketplace-builder generate               # Generate HTML pages
marketplace-builder build                  # Build deployment package
marketplace-builder deploy                 # Deploy to AWS
marketplace-builder dev                    # Start development server
marketplace-builder validate               # Validate configuration
```

### NPM Scripts (in project)
```bash
npm run generate    # Generate pages
npm run build       # Build for production
npm run deploy      # Deploy to AWS
npm run dev         # Development server
npm run validate    # Validate config
```

## 🎨 Customization

### Template Variables
- `{{LISTING_NAME}}` - Product name
- `{{LISTING_DESCRIPTION}}` - Product description
- `{{FEATURES}}` - Generated feature list HTML
- `{{PRODUCT_CODE}}` - AWS Marketplace product code
- `{{API_ENDPOINT}}` - Registration API endpoint
- `{{BRAND_COLOR}}` - Primary brand color
- `{{GRADIENT}}` - Background gradient

### Custom Templates
1. Copy `templates/landing-page.mustache`
2. Modify HTML/CSS as needed
3. Use Mustache syntax for variables
4. Regenerate with `npm run generate`

## 🚀 Deployment

### AWS S3 + CloudFront
```bash
# Build deployment package
npm run build

# Upload to S3
aws s3 sync dist/ s3://your-bucket-name/

# Invalidate CloudFront
aws cloudfront create-invalidation --distribution-id YOUR_ID --paths "/*"
```

### Automated Deployment
```bash
npm run deploy
```

## 🔧 Development

### Local Development
```bash
npm run dev
```
- Starts server on http://localhost:3000
- Hot reload on configuration changes
- Mock registration API for testing

### File Watching
The dev server watches:
- `marketplace.config.json` - Product configuration
- `templates/` - Template files

## 📦 NPM Package

### Publishing
```bash
npm run publish
```

### Using as Dependency
```json
{
  "devDependencies": {
    "@gdna/marketplace-builder": "^1.0.0"
  }
}
```

## 🎯 Use Cases

- **AWS Marketplace SaaS** - Professional landing pages
- **Product Launches** - Quick page generation
- **A/B Testing** - Multiple page variants
- **White Label** - Customizable branding
- **Multi-Product** - Manage multiple offerings

## 🤝 Contributing

1. Fork the repository
2. Create feature branch
3. Make changes
4. Add tests
5. Submit pull request

## 📄 License

MIT License - see LICENSE file for details.

## 🆘 Support

- **GitHub Issues**: Bug reports and feature requests
- **Documentation**: Full docs and examples
- **Community**: Discussions and help

---

**Built by GDNA** | **Made for AWS Marketplace** | **Production Ready**