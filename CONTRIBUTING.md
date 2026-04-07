# Contributing to Password Manager AI

Thank you for your interest in contributing to Password Manager AI! This document provides guidelines and information for contributors.

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ 
- MongoDB (local installation or MongoDB Atlas)
- Git
- A code editor (VS Code recommended)

### Development Setup

1. **Fork and Clone**
   ```bash
   git clone https://github.com/yourusername/password-manager-ai.git
   cd password-manager-ai
   ```

2. **Install Dependencies**
   ```bash
   npm run install-all
   ```

3. **Environment Setup**
   ```bash
   node setup.js
   ```
   This will create a `server/.env` file with secure keys. Update the `MONGO_URI` with your MongoDB connection string.

4. **Start Development Servers**
   ```bash
   npm run dev
   ```

## 🏗️ Project Structure

```
password-manager-ai/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/    # Reusable UI components
│   │   ├── context/       # React Context providers
│   │   ├── pages/         # Page components
│   │   └── utils/         # Utility functions
├── server/                # Node.js backend
│   ├── controllers/       # Route handlers
│   ├── middleware/        # Custom middleware
│   ├── models/           # MongoDB schemas
│   └── routes/           # API routes
└── docs/                 # Documentation
```

## 🔧 Development Guidelines

### Code Style

- **JavaScript**: Follow ESLint configuration
- **React**: Use functional components with hooks
- **CSS**: Use Tailwind CSS classes
- **Naming**: Use camelCase for variables, PascalCase for components

### Git Workflow

1. **Create a Feature Branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```

2. **Make Your Changes**
   - Write clean, readable code
   - Add comments for complex logic
   - Follow existing patterns

3. **Test Your Changes**
   ```bash
   # Run client tests
   cd client && npm test
   
   # Test API endpoints
   node test-api.js
   ```

4. **Commit Your Changes**
   ```bash
   git add .
   git commit -m "feat: add your feature description"
   ```

5. **Push and Create PR**
   ```bash
   git push origin feature/your-feature-name
   ```

### Commit Message Format

Use conventional commits:
- `feat:` - New features
- `fix:` - Bug fixes
- `docs:` - Documentation changes
- `style:` - Code style changes
- `refactor:` - Code refactoring
- `test:` - Adding tests
- `chore:` - Maintenance tasks

## 🧪 Testing

### Frontend Testing
```bash
cd client
npm test
```

### Backend Testing
```bash
cd server
npm test
```

### API Testing
```bash
node test-api.js
```

## 🔒 Security Guidelines

- **Never commit sensitive data** (API keys, passwords, etc.)
- **Use environment variables** for configuration
- **Validate all inputs** on both client and server
- **Follow OWASP guidelines** for web security
- **Use HTTPS** in production
- **Implement proper authentication** and authorization

## 📝 Documentation

- Update README.md for significant changes
- Add JSDoc comments for functions
- Update API documentation for new endpoints
- Include examples in your documentation

## 🐛 Bug Reports

When reporting bugs, please include:

1. **Description**: Clear description of the issue
2. **Steps to Reproduce**: Detailed steps
3. **Expected Behavior**: What should happen
4. **Actual Behavior**: What actually happens
5. **Environment**: OS, Node.js version, browser
6. **Screenshots**: If applicable

## 💡 Feature Requests

For feature requests:

1. **Use Case**: Describe the problem you're solving
2. **Proposed Solution**: Your suggested approach
3. **Alternatives**: Other solutions you considered
4. **Additional Context**: Screenshots, mockups, etc.

## 🎯 Areas for Contribution

### High Priority
- [ ] Unit tests for backend controllers
- [ ] Integration tests for API endpoints
- [ ] Mobile responsiveness improvements
- [ ] Accessibility enhancements
- [ ] Performance optimizations

### Medium Priority
- [ ] Browser extension
- [ ] Two-factor authentication
- [ ] Password sharing features
- [ ] Advanced analytics
- [ ] Offline mode support

### Documentation
- [ ] API documentation improvements
- [ ] Deployment guides
- [ ] Video tutorials
- [ ] Translation to other languages

## 🔍 Code Review Process

1. **Automated Checks**: All PRs must pass CI/CD pipeline
2. **Manual Review**: At least one maintainer review required
3. **Testing**: Ensure all tests pass
4. **Documentation**: Update docs if needed
5. **Security**: Security implications reviewed

## 📞 Getting Help

- **GitHub Issues**: For bugs and feature requests
- **GitHub Discussions**: For questions and general discussion
- **Discord**: [Join our community](https://discord.gg/your-invite) (if available)

## 🏆 Recognition

Contributors will be:
- Listed in the README.md contributors section
- Mentioned in release notes for significant contributions
- Invited to join the core team for outstanding contributions

## 📄 License

By contributing, you agree that your contributions will be licensed under the MIT License.

---

Thank you for contributing to Password Manager AI! 🚀