import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { SignJWT, jwtVerify } from 'jose';
import crypto from 'crypto';
import connectDB from './db';
import { User } from '../models/User';
import { Session } from '../models/Session';
import { Token } from '../models/Token';
import { LoginHistory } from '../models/LoginHistory';
import { RateLimit } from '../models/RateLimit';

// Environment variables with defaults
const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret';
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'fallback-refresh-secret';
const BCRYPT_ROUNDS = parseInt(process.env.BCRYPT_ROUNDS || '12');

// JWT Token utilities using jose (recommended for Next.js)
export class AuthTokens {
  private static secret = new TextEncoder().encode(JWT_SECRET);
  private static refreshSecret = new TextEncoder().encode(JWT_REFRESH_SECRET);

  static async createAccessToken(payload: { userId: string; email: string; role: string }) {
    return await new SignJWT(payload)
      .setProtectedHeader({ alg: 'HS256' })
      .setIssuedAt()
      .setExpirationTime('15m')
      .sign(this.secret);
  }

  static async createRefreshToken(payload: { userId: string }) {
    return await new SignJWT(payload)
      .setProtectedHeader({ alg: 'HS256' })
      .setIssuedAt()
      .setExpirationTime('7d')
      .sign(this.refreshSecret);
  }

  static async verifyAccessToken(token: string) {
    try {
      const { payload } = await jwtVerify(token, this.secret);
      return payload as { userId: string; email: string; role: string };
    } catch {
      return null;
    }
  }

  static async verifyRefreshToken(token: string) {
    try {
      const { payload } = await jwtVerify(token, this.refreshSecret);
      return payload as { userId: string };
    } catch {
      return null;
    }
  }
}

// Password utilities
export class PasswordUtils {
  static async hash(password: string): Promise<string> {
    return bcrypt.hash(password, BCRYPT_ROUNDS);
  }

  static async verify(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
  }

  static generateSecure(length: number = 16): string {
    return crypto.randomBytes(length).toString('hex');
  }

  static validateStrength(password: string): {
    isValid: boolean;
    score: number;
    feedback: string[];
  } {
    const feedback: string[] = [];
    let score = 0;

    if (password.length >= 8) score += 1;
    else feedback.push('Password must be at least 8 characters');

    if (/[a-z]/.test(password)) score += 1;
    else feedback.push('Include lowercase letters');

    if (/[A-Z]/.test(password)) score += 1;
    else feedback.push('Include uppercase letters');

    if (/\d/.test(password)) score += 1;
    else feedback.push('Include numbers');

    if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) score += 1;
    else feedback.push('Include special characters');

    return {
      isValid: score >= 4,
      score,
      feedback
    };
  }
}

// Session management
export class SessionManager {
  static async createSession(userId: string, ipAddress?: string, userAgent?: string) {
    await connectDB();
    const sessionToken = crypto.randomUUID();
    const expires = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

    const session = await Session.create({
      sessionToken,
      userId,
      expires,
      ipAddress,
      userAgent,
    });

    return session;
  }

  static async getSession(sessionToken: string) {
    await connectDB();
    return Session.findOne({ sessionToken, isActive: true }).populate('userId');
  }

  static async deleteSession(sessionToken: string) {
    await connectDB();
    return Session.findOneAndUpdate(
      { sessionToken },
      { isActive: false },
      { new: true }
    );
  }

  static async deleteAllUserSessions(userId: string) {
    await connectDB();
    return Session.updateMany(
      { userId },
      { isActive: false }
    );
  }
}

// Token management for email verification, password reset, etc.
export class TokenManager {
  static async createToken(
    userId: string,
    type: 'EMAIL_VERIFICATION' | 'PASSWORD_RESET' | 'TWO_FACTOR',
    expiresIn: string = '1h'
  ) {
    await connectDB();
    const token = crypto.randomBytes(32).toString('hex');
    const expires = new Date();
    
    switch (expiresIn) {
      case '15m':
        expires.setMinutes(expires.getMinutes() + 15);
        break;
      case '1h':
        expires.setHours(expires.getHours() + 1);
        break;
      case '24h':
        expires.setHours(expires.getHours() + 24);
        break;
      default:
        expires.setHours(expires.getHours() + 1);
    }

    await Token.create({
      userId,
      type,
      token,
      expires,
    });

    return token;
  }

  static async verifyToken(token: string, type: 'EMAIL_VERIFICATION' | 'PASSWORD_RESET' | 'TWO_FACTOR') {
    await connectDB();
    const tokenRecord = await Token.findOne({
      token,
      type,
      used: false,
      expires: { $gt: new Date() },
    }).populate('userId');

    if (tokenRecord) {
      await Token.findByIdAndUpdate(tokenRecord._id, { used: true });
    }

    return tokenRecord;
  }

  static async deleteExpiredTokens() {
    await connectDB();
    return Token.deleteMany({
      expires: { $lt: new Date() },
    });
  }
}

// Rate limiting
export class RateLimiter {
  static async checkRateLimit(key: string, maxAttempts: number = 5, windowMs: number = 15 * 60 * 1000) {
    await connectDB();
    const now = new Date();
    const resetTime = new Date(now.getTime() + windowMs);

    const existing = await RateLimit.findOne({ key });

    if (!existing) {
      await RateLimit.create({ key, count: 1, resetTime });
      return { allowed: true, remaining: maxAttempts - 1, resetTime };
    }

    if (now > existing.resetTime) {
      await RateLimit.findOneAndUpdate(
        { key },
        { count: 1, resetTime },
        { new: true }
      );
      return { allowed: true, remaining: maxAttempts - 1, resetTime };
    }

    if (existing.count >= maxAttempts) {
      return { allowed: false, remaining: 0, resetTime: existing.resetTime };
    }

    await RateLimit.findOneAndUpdate(
      { key },
      { $inc: { count: 1 } },
      { new: true }
    );

    return {
      allowed: true,
      remaining: maxAttempts - existing.count - 1,
      resetTime: existing.resetTime,
    };
  }
}

// Security utilities
export class SecurityUtils {
  static getClientIP(request: Request): string {
    const forwarded = request.headers.get('x-forwarded-for');
    const realIP = request.headers.get('x-real-ip');
    
    if (forwarded) {
      return forwarded.split(',')[0].trim();
    }
    
    if (realIP) {
      return realIP;
    }
    
    return 'unknown';
  }

  static getUserAgent(request: Request): string {
    return request.headers.get('user-agent') || 'unknown';
  }

  static sanitizeEmail(email: string): string {
    return email.toLowerCase().trim();
  }

  static isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  static generateSecureToken(length: number = 32): string {
    return crypto.randomBytes(length).toString('hex');
  }

  static hashSHA256(data: string): string {
    return crypto.createHash('sha256').update(data).digest('hex');
  }
}

// Account lockout management
export class AccountSecurity {
  static async recordLoginAttempt(userId: string, success: boolean, ipAddress: string, userAgent?: string) {
    await connectDB();
    await LoginHistory.create({
      userId,
      success,
      ipAddress,
      userAgent,
      reason: success ? 'successful_login' : 'failed_login',
    });

    if (!success) {
      const user = await User.findById(userId);
      if (user) {
        const newAttempts = user.loginAttempts + 1;
        const shouldLock = newAttempts >= 5;

        await User.findByIdAndUpdate(userId, {
          loginAttempts: newAttempts,
          lockedUntil: shouldLock ? new Date(Date.now() + 30 * 60 * 1000) : undefined, // 30 min lock
        });
      }
    } else {
      await User.findByIdAndUpdate(userId, {
        loginAttempts: 0,
        lockedUntil: undefined,
        lastLogin: new Date(),
      });
    }
  }

  static async isAccountLocked(userId: string): Promise<boolean> {
    await connectDB();
    const user = await User.findById(userId);
    if (!user || !user.lockedUntil) return false;
    
    if (new Date() > user.lockedUntil) {
      await User.findByIdAndUpdate(userId, {
        lockedUntil: undefined,
        loginAttempts: 0,
      });
      return false;
    }
    
    return true;
  }
}