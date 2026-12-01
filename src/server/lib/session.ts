import type { FastifyReply, FastifyRequest } from 'fastify';
import type { User, Farm, CharacterProfile } from '@/generated/prisma/client.js';
import type { AppConfig } from '../config.js';
import type { Database } from './db.js';
import { AppError } from './errors.js';
import { createSessionToken, hashToken } from './security.js';

export type AuthenticatedUser = User & { farm: Farm; characterProfile: CharacterProfile | null };

export function setSessionCookie(
  reply: FastifyReply,
  config: AppConfig,
  token: string,
  expiresAt: Date,
): void {
  reply.setCookie(config.SESSION_COOKIE_NAME, token, {
    path: '/',
    httpOnly: true,
    sameSite: 'lax',
    secure: config.NODE_ENV === 'production',
    expires: expiresAt,
  });
}

export function clearSessionCookie(reply: FastifyReply, config: AppConfig): void {
  reply.clearCookie(config.SESSION_COOKIE_NAME, {
    path: '/',
    httpOnly: true,
    sameSite: 'lax',
    secure: config.NODE_ENV === 'production',
  });
}

export async function issueSession(
  database: Database,
  config: AppConfig,
  userId: string,
  userAgent?: string,
): Promise<{ token: string; expiresAt: Date }> {
  const token = createSessionToken();
  const expiresAt = new Date(Date.now() + config.SESSION_TTL_DAYS * 86_400_000);
  await database.session.create({
    data: { userId, tokenHash: hashToken(token), expiresAt, userAgent: userAgent?.slice(0, 500) },
  });
  return { token, expiresAt };
}

export async function requireUser(
  request: FastifyRequest,
  database: Database,
  config: AppConfig,
): Promise<{ user: AuthenticatedUser; sessionId: string }> {
  const token = request.cookies[config.SESSION_COOKIE_NAME];
  if (!token) throw new AppError(401, 'UNAUTHENTICATED', 'Authentication is required.');
  const session = await database.session.findUnique({
    where: { tokenHash: hashToken(token) },
    include: { user: { include: { farm: true, characterProfile: true } } },
  });
  if (!session || session.expiresAt <= new Date() || !session.user.isActive) {
    if (session) await database.session.delete({ where: { id: session.id } });
    throw new AppError(401, 'UNAUTHENTICATED', 'Authentication is required.');
  }
  return { user: session.user, sessionId: session.id };
}
