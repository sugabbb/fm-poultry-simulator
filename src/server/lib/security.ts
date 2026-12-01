import { createHash, randomBytes } from 'node:crypto';
import argon2 from 'argon2';
import { passwordSchema } from '@/shared/contracts.js';

const dummyHash = argon2.hash('not-a-real-password-48291', { type: argon2.argon2id });

export function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

export function loginAttemptKey(email: string, ip: string): string {
  return hashToken(`${email.toLowerCase()}|${ip}`);
}

export function createSessionToken(): string {
  return randomBytes(32).toString('base64url');
}

export async function hashPassword(password: string): Promise<string> {
  passwordSchema.parse(password);
  return argon2.hash(password, {
    type: argon2.argon2id,
    memoryCost: 19_456,
    timeCost: 2,
    parallelism: 1,
  });
}

export async function verifyPassword(password: string, encoded?: string | null): Promise<boolean> {
  try {
    return await argon2.verify(encoded ?? (await dummyHash), password);
  } catch {
    return false;
  }
}
