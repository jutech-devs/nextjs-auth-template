# 🔐 Next.js Advanced Authentication System

## 🎯 Overview

This is a **production-ready, enterprise-grade authentication system** built with Next.js 14+, TypeScript, and MongoDB. It implements modern security practices and provides a complete authentication solution that developers will love.

## ✨ Key Features

### 🛡️ Security Features
- **JWT + Session Management** - Dual token system with automatic refresh
- **Rate Limiting** - Brute force protection on all sensitive endpoints
- **Account Lockout** - Automatic lockout after failed login attempts
- **Password Strength Validation** - Enforced strong password requirements
- **Email Enumeration Protection** - Prevents user discovery attacks
- **CSRF Protection** - Secure forms and API endpoints
- **Security Headers** - Comprehensive security headers via middleware
- **Input Validation** - Zod schema validation on all inputs

### 🔑 Authentication Flow
- **Registration** with email verification
- **Login** with optional 2FA support
- **Password Reset** via secure email tokens
- **Email Verification** with resend capability
- **Two-Factor Authentication** (TOTP) with backup codes
- **Session Management** with device tracking
- **Remember Me** functionality

### 👤 User Management
- **Role-Based Access Control** (USER, ADMIN, MODERATOR)
- **Protected Routes** with middleware
- **User Profile Management** with tabbed interface
- **Account Settings** with password change
- **Login History** tracking
- **Device Management**

### 🎨 Developer Experience
- **TypeScript** - Fully typed with zero compilation errors
- **Modern UI** - Responsive design with Tailwind CSS
- **Error Handling** - Comprehensive error management
- **Clean Architecture** - Modular and maintainable code
- **Testing Ready** - Clean separation of concerns
- **Development Tools** - Seeding scripts and utilities

## 🚀 Quick Start

### Prerequisites
```bash
Node.js 18+
MongoDB (local or Atlas)
SMTP server for emails
```

### Installation
```bash
# Clone and install
git clone <your-repo>
cd nextjs-auth
npm install

# Setup environment
cp .env.local.example .env.local
# Edit .env.local with your configuration

# Seed database (optional)
npm run db:seed

# Start development server
npm run dev
```

## 📁 Project Structure

```
nextjs-auth/
├── app/                    # Next.js App Router
│   ├── api/auth/          # Authentication API routes
│   │   ├── login/         # Login endpoint
│   │   ├── register/      # Registration endpoint
│   │   ├── logout/        # Logout endpoint
│   │   ├── refresh/       # Token refresh
│   │   ├── me/            # Current user info
│   │   ├── forgot-password/
│   │   ├── reset-password/
│   │   ├── verify-email/
│   │   ├── resend-verification/
│   │   ├── change-password/
│   │   └── 2fa/           # Two-factor auth
│   ├── auth/              # Auth pages
│   │   ├── login/
│   │   ├── register/
│   │   ├── forgot-password/
│   │   ├── reset-password/
│   │   └── verify-email/
│   ├── dashboard/         # Protected dashboard
│   ├── profile/           # User profile management
│   └── 2fa/              # 2FA settings
├── src/
│   ├── components/        # React components
│   │   ├── LoginForm.tsx
│   │   ├── RegisterForm.tsx
│   │   └── ProtectedRoute.tsx
│   ├── contexts/         # React contexts
│   │   └── AuthContext.tsx
│   ├── lib/              # Core logic
│   │   ├── auth.ts       # Authentication utilities
│   │   ├── db.ts         # Database connection
│   │   └── email.ts      # Email service
│   ├── models/           # MongoDB models
│   │   ├── User.ts
│   │   ├── Session.ts
│   │   ├── Token.ts
│   │   ├── LoginHistory.ts
│   │   └── RateLimit.ts
│   └── types/            # TypeScript types
│       └── auth.ts
├── scripts/              # Development scripts
│   └── seed.js          # Database seeding
├── proxy.ts             # Authentication middleware
└── README.md
```

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login with 2FA support
- `POST /api/auth/logout` - User logout
- `POST /api/auth/refresh` - Token refresh
- `GET /api/auth/me` - Get current user info

### Password Management
- `POST /api/auth/forgot-password` - Request password reset
- `POST /api/auth/reset-password` - Reset password with token
- `POST /api/auth/change-password` - Change password (authenticated)

### Email Verification
- `POST /api/auth/verify-email` - Verify email with token
- `POST /api/auth/resend-verification` - Resend verification email

### Two-Factor Authentication
- `GET /api/auth/2fa` - Get 2FA status
- `POST /api/auth/2fa` - Enable/disable 2FA

## 🛠️ Configuration

### Environment Variables
```env
# Database
DATABASE_URL="mongodb://localhost:27017/nextjs_auth"

# JWT Secrets (Generate strong secrets!)
JWT_SECRET="your-super-secret-jwt-key-min-32-chars"
JWT_REFRESH_SECRET="your-super-secret-refresh-key-min-32-chars"

# Email Configuration
SMTP_HOST="smtp.gmail.com"
SMTP_PORT="587"
SMTP_USER="your-email@gmail.com"
SMTP_PASS="your-app-password"
FROM_EMAIL="your-email@gmail.com"

# Security
BCRYPT_ROUNDS="12"
```

### Customization Examples

#### Adding Custom User Fields
```typescript
// In src/models/User.ts
export interface IUser extends Document {
  // Add your fields
  company?: string;
  phone?: string;
  avatar?: string;
}
```

#### Custom Protected Routes
```typescript
// In proxy.ts
const protectedRoutes = ['/dashboard', '/profile', '/your-route'];
```

#### Custom Email Templates
```typescript
// In src/lib/email.ts
export class EmailService {
  static async sendCustomEmail(to: string, data: any) {
    // Your custom email logic
  }
}
```

## 🧪 Development

### Available Scripts
```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run type-check   # TypeScript type checking
npm run lint         # ESLint checking
npm run lint:fix     # Fix ESLint issues
npm run db:seed      # Seed database with test data
```

### Test Accounts (after seeding)
```
Admin: admin@example.com / Admin123!
User: user@example.com / User123!
Moderator: moderator@example.com / Mod123!
Unverified: unverified@example.com / Unverified123!
```

## 🔒 Security Best Practices

### Production Checklist
- [ ] Use strong, unique JWT secrets (min 32 characters)
- [ ] Enable HTTPS/SSL certificates
- [ ] Set secure cookie flags in production
- [ ] Configure CORS properly
- [ ] Use MongoDB with authentication
- [ ] Set up proper logging and monitoring
- [ ] Regular security updates
- [ ] Environment-specific configurations

### Security Features Implemented
- ✅ Password hashing with bcrypt (12 rounds)
- ✅ JWT tokens with short expiration
- ✅ Refresh token rotation
- ✅ Rate limiting on sensitive endpoints
- ✅ Account lockout after failed attempts
- ✅ Email enumeration protection
- ✅ CSRF protection
- ✅ Input validation and sanitization
- ✅ Security headers via middleware
- ✅ Session management with cleanup

## 📚 Usage Examples

### Protecting Components
```typescript
import ProtectedRoute from '@/components/ProtectedRoute';

export default function AdminPage() {
  return (
    <ProtectedRoute requiredRole="ADMIN">
      <div>Admin only content</div>
    </ProtectedRoute>
  );
}
```

### Using Auth Context
```typescript
import { useAuth } from '@/contexts/AuthContext';

export default function MyComponent() {
  const { user, login, logout, isAuthenticated } = useAuth();
  
  if (!isAuthenticated) {
    return <div>Please log in</div>;
  }
  
  return <div>Welcome, {user?.firstName}!</div>;
}
```

### API Route Protection
```typescript
import { AuthTokens } from '@/lib/auth';

export async function GET(request: NextRequest) {
  const token = request.cookies.get('access-token')?.value;
  const user = await AuthTokens.verifyAccessToken(token);
  
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  
  // Your protected API logic
}
```

## 🚀 Deployment

### Vercel Deployment
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Set environment variables in Vercel dashboard
```

### Docker Deployment
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

MIT License - feel free to use in your projects!

## 🆘 Support

- 📖 Check the documentation above
- 🐛 [Report bugs](https://github.com/your-repo/issues)
- 💡 [Request features](https://github.com/your-repo/issues)
- 💬 [Join discussions](https://github.com/your-repo/discussions)

---

**Built with ❤️ for the developer community**

*This authentication system is production-ready and follows industry best practices. Perfect for startups, enterprises, and developers who need a robust auth solution.*