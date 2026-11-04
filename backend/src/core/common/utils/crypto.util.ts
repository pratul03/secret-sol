import * as bcrypt from 'bcryptjs';
import { randomBytes, createHash } from 'crypto';

const SALT_ROUNDS = 12;

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

/**
 * Generate a cryptographically secure random token.
 */
export function generateToken(byteLength = 32): string {
  return randomBytes(byteLength).toString('hex');
}

/**
 * Generate a numeric OTP of the given length.
 */
export function generateOtp(length = 6): string {
  const max = Math.pow(10, length);
  const otp = Math.floor(Math.random() * max);
  return otp.toString().padStart(length, '0');
}

/**
 * Hash a token for secure storage (not for passwords).
 */
export function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}
