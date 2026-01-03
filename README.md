# 🚀 NextAuth Pro - Enterprise Authentication Template

<div align="center">
  <img src="https://img.shields.io/badge/Next.js-14-black?style=for-the-badge&logo=next.js" alt="Next.js 14" />
  <img src="https://img.shields.io/badge/TypeScript-5-blue?style=for-the-badge&logo=typescript" alt="TypeScript" />
  <img src="https://img.shields.io/badge/shadcn/ui-Latest-purple?style=for-the-badge" alt="shadcn/ui" />
  <img src="https://img.shields.io/badge/License-MIT-green?style=for-the-badge" alt="MIT License" />
</div>

<div align="center">
  <h3>The most advanced Next.js authentication template with enterprise-grade security, beautiful UI components, and developer-friendly features.</h3>
  <p><strong>Get from zero to production in minutes.</strong></p>
</div>

## ✨ Features

### 🔐 **Authentication & Security**
- **Email/Password Authentication** with secure password hashing
- **OAuth Integration** (Google & GitHub) with one-click social login
- **Two-Factor Authentication (2FA)** with TOTP and backup codes
- **Email Verification** with customizable templates
- **Password Reset** with secure token-based flow
- **Session Management** with JWT tokens and refresh tokens
- **Rate Limiting** to prevent brute force attacks
- **CSRF Protection** and security headers

### 🎨 **Modern UI/UX**
- **Beautiful Design** with shadcn/ui components
- **Dark Mode Support** with automatic theme switching
- **Responsive Design** that works on all devices
- **Glass Morphism Effects** and gradient backgrounds
- **Smooth Animations** and micro-interactions
- **Accessibility Compliant** (WCAG 2.1 AA)
- **Loading States** and error handling

### 🛠️ **Developer Experience**
- **TypeScript** with 100% type coverage
- **ESLint & Prettier** for code quality
- **CLI Tools** for easy setup and management
- **Hot Reload** development experience
- **Comprehensive Documentation**
- **Testing Utilities** and examples

### 🚀 **Production Ready**
- **Database Agnostic** (works with any database)
- **Environment Configuration** management
- **Docker Support** with production containers
- **Performance Optimized** with Next.js 14
- **SEO Friendly** with proper meta tags
- **Error Monitoring** integration ready

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- npm, yarn, or pnpm
- Database (PostgreSQL, MySQL, SQLite, etc.)

### Installation

```bash
# Clone the repository
git clone https://github.com/your-username/nextauth-pro.git
cd nextauth-pro

# Install dependencies
npm install

# Set up environment variables
cp .env.local.example .env.local

# Run the CLI setup (optional)
npm run cli setup

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see your application.

## ⚙️ Configuration

### Environment Variables

Create a `.env.local` file in the root directory:

```env
# Database
DATABASE_URL="mongodb://localhost:27017/nextjs_auth"
# or for MongoDB Atlas:
# DATABASE_URL="mongodb+srv://username:password@cluster.mongodb.net/nextjs_auth"

# JWT Secrets (Generate strong secrets in production)
JWT_SECRET="your-super-secret-jwt-key-change-in-production"
JWT_REFRESH_SECRET="your-super-secret-refresh-key-change-in-production"

# Session Secret
SESSION_SECRET="your-super-secret-session-key-change-in-production"

# Email Configuration
SMTP_HOST="smtp.gmail.com"
SMTP_PORT="587"
SMTP_USER="your-email@gmail.com"
SMTP_PASS="your-app-password"
FROM_EMAIL="your-email@gmail.com"

# App Configuration
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-nextauth-secret-change-in-production"

# OAuth Providers (Optional)
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"
GITHUB_CLIENT_ID="your-github-client-id"
GITHUB_CLIENT_SECRET="your-github-client-secret"

# Security
BCRYPT_ROUNDS="12"
TOKEN_EXPIRY="15m"
REFRESH_TOKEN_EXPIRY="7d"
RESET_TOKEN_EXPIRY="1h"

# Rate Limiting
RATE_LIMIT_MAX="5"
RATE_LIMIT_WINDOW="900000"
```

### Environment Variables Explained

| Variable | Description | Required |
|----------|-------------|----------|
| `DATABASE_URL` | MongoDB connection string (local or Atlas) | ✅ |
| `JWT_SECRET` | Secret key for JWT token signing | ✅ |
| `JWT_REFRESH_SECRET` | Secret key for refresh token signing | ✅ |
| `SESSION_SECRET` | Secret key for session encryption | ✅ |
| `SMTP_HOST` | SMTP server hostname | ✅ |
| `SMTP_PORT` | SMTP server port (usually 587) | ✅ |
| `SMTP_USER` | SMTP username/email | ✅ |
| `SMTP_PASS` | SMTP password or app password | ✅ |
| `FROM_EMAIL` | Email address for outgoing emails | ✅ |
| `NEXTAUTH_URL` | Base URL of your application | ✅ |
| `NEXTAUTH_SECRET` | NextAuth.js secret for encryption | ✅ |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID | ❌ |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret | ❌ |
| `GITHUB_CLIENT_ID` | GitHub OAuth client ID | ❌ |
| `GITHUB_CLIENT_SECRET` | GitHub OAuth client secret | ❌ |
| `BCRYPT_ROUNDS` | Password hashing rounds (default: 12) | ❌ |
| `TOKEN_EXPIRY` | JWT token expiration time | ❌ |
| `REFRESH_TOKEN_EXPIRY` | Refresh token expiration time | ❌ |
| `RESET_TOKEN_EXPIRY` | Password reset token expiration | ❌ |
| `RATE_LIMIT_MAX` | Max requests per window | ❌ |
| `RATE_LIMIT_WINDOW` | Rate limit window in milliseconds | ❌ |

### OAuth Setup

#### Google OAuth
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing
3. Enable Google+ API
4. Create OAuth 2.0 credentials
5. Add authorized redirect URI: `http://localhost:3000/api/auth/oauth/google/callback`

#### GitHub OAuth
1. Go to GitHub Settings > Developer settings > OAuth Apps
2. Create a new OAuth App
3. Set Authorization callback URL: `http://localhost:3000/api/auth/oauth/github/callback`

## 📁 Project Structure

```
nextauth-pro/
├── app/                    # Next.js 14 App Router
│   ├── auth/              # Authentication pages
│   │   ├── login/         # Sign in page
│   │   ├── register/      # Sign up page
│   │   ├── forgot-password/ # Password reset
│   │   └── verify-email/  # Email verification
│   ├── dashboard/         # Protected dashboard
│   ├── admin/            # Admin panel
│   ├── 2fa/              # Two-factor auth setup
│   └── api/              # API routes
├── src/
│   ├── components/       # Reusable components
│   ├── contexts/         # React contexts
│   ├── hooks/           # Custom hooks
│   ├── lib/             # Utility functions
│   ├── models/          # Database models
│   └── types/           # TypeScript types
├── components/ui/        # shadcn/ui components
└── scripts/             # CLI tools and scripts
```

## 🎨 UI Components

Built with [shadcn/ui](https://ui.shadcn.com/) for beautiful, accessible components:

- **Forms** - Login, register, password reset
- **Cards** - Feature cards, stats cards
- **Buttons** - Primary, secondary, social login
- **Inputs** - Text, password, email with validation
- **Alerts** - Success, error, warning messages
- **Modals** - Confirmation dialogs
- **Navigation** - Headers, footers, breadcrumbs

## 🔧 CLI Commands

```bash
# Setup project (generates secrets, creates directories)
npm run cli setup

# Create admin user
npm run cli create-admin <email> <password>

# Seed database with test data
npm run cli seed

# Generate new JWT secrets
npm run cli generate-secrets
```

## 🛡️ Security Features

- **Password Hashing** with bcrypt
- **JWT Tokens** with expiration and refresh
- **Rate Limiting** on authentication endpoints
- **CSRF Protection** with tokens
- **Input Validation** and sanitization
- **SQL Injection Prevention**
- **XSS Protection** with Content Security Policy
- **Secure Headers** configuration
- **Session Security** with httpOnly cookies

## 📱 Pages & Features

### Authentication Pages
- **Home** - Beautiful landing page with features
- **Sign In** - Email/password + social login
- **Sign Up** - Registration with password strength
- **Forgot Password** - Email-based password reset
- **Reset Password** - Secure password reset form
- **Verify Email** - Email verification flow
- **2FA Setup** - Two-factor authentication

### Protected Pages
- **Dashboard** - User dashboard with profile
- **Admin Panel** - User management (admin only)
- **Profile** - User profile management
- **Settings** - Account settings and preferences

## 🚀 Deployment

### Vercel (Recommended)
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Set environment variables in Vercel dashboard
```

### Docker
```bash
# Build image
docker build -t nextauth-pro .

# Run container
docker run -p 3000:3000 nextauth-pro
```

### Other Platforms
- **Netlify** - Works with static export
- **Railway** - One-click deployment
- **Heroku** - Traditional deployment
- **AWS/GCP/Azure** - Cloud deployment

## 🧪 Testing

```bash
# Run tests
npm test

# Run tests in watch mode
npm run test:watch

# Run E2E tests
npm run test:e2e

# Generate coverage report
npm run test:coverage
```

## 📚 Documentation

- [Authentication Flow](./docs/authentication.md)
- [API Reference](./docs/api.md)
- [Deployment Guide](./docs/deployment.md)
- [Customization](./docs/customization.md)
- [Troubleshooting](./docs/troubleshooting.md)

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guide](./CONTRIBUTING.md) for details.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](./LICENSE) file for details.

## 🙏 Acknowledgments

- [Next.js](https://nextjs.org/) - The React framework
- [shadcn/ui](https://ui.shadcn.com/) - Beautiful UI components
- [Tailwind CSS](https://tailwindcss.com/) - Utility-first CSS
- [Lucide React](https://lucide.dev/) - Beautiful icons
- [TypeScript](https://www.typescriptlang.org/) - Type safety

## 📞 Support

- 📧 Email: support@nextauthpro.com
- 💬 Discord: [Join our community](https://discord.gg/nextauthpro)
- 🐛 Issues: [GitHub Issues](https://github.com/your-username/nextauth-pro/issues)
- 📖 Docs: [Documentation](https://docs.nextauthpro.com)

---

<div align="center">
  <p><strong>Built with ❤️ by the NextAuth Pro team</strong></p>
  <p>⭐ Star us on GitHub if this project helped you!</p>
</div>