# Contributing to EcoFlow: ODOO-ADANI

Thank you for your interest in contributing to the EcoFlow ECO Management System! We welcome contributions from the community.

## 📋 Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [How Can I Contribute?](#how-can-i-contribute)
- [Development Setup](#development-setup)
- [Pull Request Process](#pull-request-process)
- [Coding Standards](#coding-standards)
- [Commit Message Guidelines](#commit-message-guidelines)
- [Testing](#testing)

---

## 📜 Code of Conduct

This project and everyone participating in it is governed by our [Code of Conduct](CODE_OF_CONDUCT.md). By participating, you are expected to uphold this code.

## 🚀 Getting Started

1. **Fork the repository** on GitHub
2. **Clone your fork** locally
   ```bash
   git clone https://github.com/YOUR-USERNAME/ODOO-ADANI.git
   cd ODOO-ADANI
   ```
3. **Create a branch** for your changes
   ```bash
   git checkout -b feature/your-feature-name
   ```

## 🤝 How Can I Contribute?

### Reporting Bugs

Before creating bug reports, please check existing issues to avoid duplicates. When creating a bug report, include:

- **Clear descriptive title**
- **Steps to reproduce** the issue
- **Expected behavior**
- **Actual behavior**
- **Screenshots** (if applicable)
- **Environment details** (OS, Node version, browser, etc.)
- **Additional context**

Use the [Bug Report template](.github/ISSUE_TEMPLATE/bug_report.md) when creating bug reports.

### Suggesting Enhancements

Enhancement suggestions are tracked as GitHub issues. When creating an enhancement suggestion, include:

- **Clear descriptive title**
- **Detailed description** of the proposed functionality
- **Use cases** and examples
- **Potential implementation approach** (if you have ideas)

Use the [Feature Request template](.github/ISSUE_TEMPLATE/feature_request.md).

### Pull Requests

We actively welcome your pull requests:

1. Fork the repo and create your branch from `main`
2. If you've added code that should be tested, add tests
3. If you've changed APIs, update the documentation
4. Ensure the test suite passes
5. Make sure your code follows the existing code style
6. Issue that pull request!

## 💻 Development Setup

### Prerequisites

- Node.js 20.x or higher
- PostgreSQL 14.x or higher
- npm or yarn package manager

### Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your database credentials

# Run database migrations
npm run migrate

# Start development server
npm run dev
```

### Frontend Setup

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your API endpoint

# Start development server
npm run dev
```

### Database Setup

```bash
# Create database
createdb ecoflow_db

# Run migrations (from backend directory)
npm run migrate

# (Optional) Seed with sample data
npm run seed
```

## 🔄 Pull Request Process

1. **Update Documentation**: Ensure README.md and other docs reflect your changes
2. **Update Version Numbers**: Follow [Semantic Versioning](https://semver.org/)
3. **Self-Review**: Review your own code before submitting
4. **Link Issues**: Reference related issues in your PR description
5. **Wait for Review**: At least one maintainer must approve before merging
6. **Address Feedback**: Respond to review comments promptly

### PR Title Format

```
<type>(<scope>): <short description>

Examples:
feat(eco): add export functionality for ECO reports
fix(auth): resolve JWT token expiration issue
docs(readme): update installation instructions
refactor(api): optimize database queries in ECO service
```

## 📝 Coding Standards

### TypeScript/JavaScript

- Use **TypeScript** for all new code
- Follow **ESLint** configuration
- Use **Prettier** for code formatting
- Write **meaningful variable names**
- Add **JSDoc comments** for public APIs
- Avoid **any** type, use proper typing

### Code Style

```typescript
// ✅ Good
interface EcoRequest {
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high';
}

async function createEco(data: EcoRequest): Promise<Eco> {
  // Implementation
}

// ❌ Avoid
function createEco(data: any): any {
  // Implementation
}
```

### File Organization

```
backend/
├── src/
│   ├── controllers/    # Request handlers
│   ├── services/       # Business logic
│   ├── models/         # Database models
│   ├── routes/         # API routes
│   ├── middleware/     # Express middleware
│   ├── utils/          # Helper functions
│   └── types/          # TypeScript types
```

## 📧 Commit Message Guidelines

We follow the [Conventional Commits](https://www.conventionalcommits.org/) specification:

### Format

```
<type>(<scope>): <subject>

<body>

<footer>
```

### Types

- **feat**: New feature
- **fix**: Bug fix
- **docs**: Documentation changes
- **style**: Code style changes (formatting, semicolons, etc.)
- **refactor**: Code refactoring
- **test**: Adding or updating tests
- **chore**: Maintenance tasks
- **perf**: Performance improvements

### Examples

```bash
feat(eco): add bulk approval functionality

- Added bulk select UI for ECOs
- Implemented bulk approval API endpoint
- Added permission checks for bulk operations

Closes #123

fix(auth): prevent token expiration during active sessions

The JWT tokens were expiring even during active user sessions.
Now tokens are refreshed automatically 5 minutes before expiry.

Fixes #456
```

## 🧪 Testing

### Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage

# Run specific test file
npm test -- auth.test.ts
```

### Writing Tests

- Write tests for all new features
- Maintain or improve code coverage
- Use descriptive test names
- Follow AAA pattern (Arrange, Act, Assert)

```typescript
describe('EcoService', () => {
  describe('createEco', () => {
    it('should create a new ECO with valid data', async () => {
      // Arrange
      const ecoData = {
        title: 'Test ECO',
        description: 'Test Description',
        priority: 'high'
      };

      // Act
      const result = await ecoService.createEco(ecoData);

      // Assert
      expect(result).toBeDefined();
      expect(result.title).toBe(ecoData.title);
    });
  });
});
```

## 🏷️ Issue Labels

- `bug` - Something isn't working
- `enhancement` - New feature or request
- `documentation` - Documentation improvements
- `good first issue` - Good for newcomers
- `help wanted` - Extra attention needed
- `question` - Further information requested
- `wontfix` - This will not be worked on
- `duplicate` - This issue already exists
- `invalid` - This doesn't seem right

## 📞 Getting Help

- **Issues**: [GitHub Issues](https://github.com/KunjShah95/ODOO-ADANI/issues)
- **Discussions**: [GitHub Discussions](https://github.com/KunjShah95/ODOO-ADANI/discussions)
- **Email**: Open an issue for support questions

## 🙏 Recognition

Contributors will be recognized in our [README.md](README.md) and release notes.

---

Thank you for contributing to EcoFlow! 🎉
