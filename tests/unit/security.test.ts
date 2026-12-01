import { describe, expect, it } from 'vitest';
import {
  createSessionToken,
  hashPassword,
  hashToken,
  loginAttemptKey,
  verifyPassword,
} from '@/server/lib/security.js';

describe('security primitives', () => {
  it('hashes and verifies passwords without storing plaintext', async () => {
    const encoded = await hashPassword('secure-farm-2026');
    expect(encoded).not.toContain('secure-farm-2026');
    await expect(verifyPassword('secure-farm-2026', encoded)).resolves.toBe(true);
    await expect(verifyPassword('incorrect-password', encoded)).resolves.toBe(false);
  });

  it('creates opaque random session tokens and stable hashes', () => {
    const first = createSessionToken();
    const second = createSessionToken();
    expect(first).not.toBe(second);
    expect(hashToken(first)).toHaveLength(64);
    expect(hashToken(first)).toBe(hashToken(first));
  });

  it('normalizes email in the login throttle key', () => {
    expect(loginAttemptKey('USER@example.com', '127.0.0.1')).toBe(
      loginAttemptKey('user@example.com', '127.0.0.1'),
    );
  });
});
