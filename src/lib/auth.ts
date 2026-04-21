/**
 * Authentication Utilities
 * JWT handling, password hashing, and session management
 */

import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import bcrypt from 'bcryptjs';

// ============================================
// CONFIGURATION
// ============================================

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || 'your-secret-key-change-in-production'
);

const TOKEN_EXPIRY = '24h';
const COOKIE_NAME = 'auth-token';

// ============================================
// TYPES
// ============================================

export interface User {
  id: string;
  email: string;
  full_name?: string | null;
  role: 'superadmin' | 'admin' | 'asesor';
  is_active: boolean;
  phone?: string | null;
  last_login?: string | null;
}

export interface JWTPayload {
  sub: string; // user id
  email: string;
  full_name?: string | null;
  role: string;
}

// ============================================
// PASSWORD HASHING
// ============================================

/**
 * Hash a plain text password
 */
export async function hashPassword(password: string): Promise<string> {
  const saltRounds = 12;
  return bcrypt.hash(password, saltRounds);
}

/**
 * Verify a password against a hash
 */
export async function verifyPassword(
  password: string,
  passwordHash: string
): Promise<boolean> {
  return bcrypt.compare(password, passwordHash);
}

// ============================================
// JWT TOKEN MANAGEMENT
// ============================================

/**
 * Create a JWT token for a user
 */
export async function createToken(user: User): Promise<string> {
  const payload: JWTPayload = {
    sub: user.id,
    email: user.email,
    full_name: user.full_name,
    role: user.role,
  };

  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(TOKEN_EXPIRY)
    .sign(JWT_SECRET);
}

/**
 * Verify and decode a JWT token
 */
export async function verifyToken(token: string): Promise<JWTPayload | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    return payload as JWTPayload;
  } catch (error) {
    console.error('Token verification failed:', error);
    return null;
  }
}

// ============================================
// COOKIE MANAGEMENT
// ============================================

/**
 * Set auth token cookie
 */
export async function setAuthTokenCookie(token: string): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24, // 24 hours
    path: '/',
  });
}

/**
 * Remove auth token cookie
 */
export async function removeAuthTokenCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 0,
    path: '/',
  });
}

/**
 * Get auth token from cookie
 */
export async function getAuthToken(): Promise<string | undefined> {
  const cookieStore = await cookies();
  return cookieStore.get(COOKIE_NAME)?.value;
}

// ============================================
// SESSION MANAGEMENT
// ============================================

/**
 * Get current user from session
 * Can be used in Server Components and Server Actions
 */
export async function getCurrentUser(): Promise<User | null> {
  try {
    const token = await getAuthToken();
    
    if (!token) {
      return null;
    }

    const payload = await verifyToken(token);
    
    if (!payload) {
      return null;
    }

    return {
      id: payload.sub,
      email: payload.email,
      full_name: payload.full_name,
      role: payload.role as 'superadmin' | 'admin' | 'asesor',
      is_active: true,
    };
  } catch (error) {
    console.error('Error getting current user:', error);
    return null;
  }
}

/**
 * Check if user has required role
 */
export function hasRole(user: User | null, allowedRoles: string[]): boolean {
  if (!user) return false;
  return allowedRoles.includes(user.role);
}

// ============================================
// AUTH HELPERS
// ============================================

/**
 * Validate email format
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Validate password strength
 */
export function isValidPassword(password: string): { valid: boolean; error?: string } {
  if (password.length < 8) {
    return { valid: false, error: 'Password must be at least 8 characters' };
  }
  if (!/[A-Z]/.test(password)) {
    return { valid: false, error: 'Password must contain at least one uppercase letter' };
  }
  if (!/[a-z]/.test(password)) {
    return { valid: false, error: 'Password must contain at least one lowercase letter' };
  }
  if (!/[0-9]/.test(password)) {
    return { valid: false, error: 'Password must contain at least one number' };
  }
  return { valid: true };
}
