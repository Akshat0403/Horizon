import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'horizon_finance_super_secret_key_2026_change_me';

export interface UserTokenPayload {
  userId: number;
  email: string;
  name: string;
}

/**
 * Hashes a plaintext password using bcrypt.
 * @param password Plaintext password to hash
 */
export async function hashPassword(password: string): Promise<string> {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(password, salt);
}

/**
 * Compares a plaintext password against a stored hash.
 * @param password Plaintext password
 * @param hash Stored bcrypt password hash
 */
export async function comparePassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

/**
 * Creates a signed JWT token containing user payload.
 * @param payload Payload to sign inside token
 * @returns signed JWT string
 */
export function signToken(payload: UserTokenPayload): string {
  // Signs token with 7-day expiration
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
}

/**
 * Verifies a JWT token and returns payload if valid.
 * @param token JWT token string
 * @returns Decoded payload or null if invalid
 */
export function verifyToken(token: string): UserTokenPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as UserTokenPayload;
  } catch (error) {
    return null;
  }
}
