import type { FastifyInstance } from 'fastify';
import type { AppConfig } from '../config.js';
import type { Database } from '../lib/db.js';
import { AppError, validationError } from '../lib/errors.js';
import { loginAttemptKey, verifyPassword } from '../lib/security.js';
import { clearSessionCookie, issueSession, requireUser, setSessionCookie } from '../lib/session.js';
import { sessionData } from '../lib/serializers.js';
import { loginSchema } from '@/shared/contracts.js';

export function registerAuthRoutes(
  app: FastifyInstance,
  database: Database,
  config: AppConfig,
): void {
  app.post(
    '/api/v1/auth/login',
    { schema: { tags: ['Authentication'] } },
    async (request, reply) => {
      const parsed = loginSchema.safeParse(request.body);
      if (!parsed.success) throw validationError(parsed.error);
      const now = new Date();
      const keyHash = loginAttemptKey(parsed.data.email, request.ip);
      const attempt = await database.authLoginAttempt.findUnique({ where: { keyHash } });
      if (attempt?.lockedUntil && attempt.lockedUntil > now) {
        throw new AppError(429, 'LOGIN_THROTTLED', 'Too many login attempts. Try again later.');
      }

      const user = await database.user.findUnique({
        where: { email: parsed.data.email },
        include: { farm: true, characterProfile: true },
      });
      const valid = await verifyPassword(parsed.data.password, user?.passwordHash);
      if (!user || !user.isActive || !valid) {
        const withinWindow = attempt
          ? attempt.lastAttemptAt >= new Date(now.getTime() - 60_000)
          : false;
        const attempts = withinWindow ? (attempt?.attempts ?? 0) + 1 : 1;
        await database.authLoginAttempt.upsert({
          where: { keyHash },
          create: {
            keyHash,
            attempts,
            lastAttemptAt: now,
            lockedUntil: attempts >= 5 ? new Date(now.getTime() + 60_000) : null,
          },
          update: {
            attempts,
            lastAttemptAt: now,
            lockedUntil: attempts >= 5 ? new Date(now.getTime() + 60_000) : null,
          },
        });
        throw new AppError(401, 'INVALID_CREDENTIALS', 'Authentication credentials are invalid.');
      }

      await database.authLoginAttempt.deleteMany({ where: { keyHash } });
      const session = await issueSession(database, config, user.id, request.headers['user-agent']);
      setSessionCookie(reply, config, session.token, session.expiresAt);
      return { data: sessionData(user) };
    },
  );

  app.get('/api/v1/auth/me', { schema: { tags: ['Authentication'] } }, async (request) => {
    const { user } = await requireUser(request, database, config);
    return { data: sessionData(user) };
  });

  app.post(
    '/api/v1/auth/logout',
    { schema: { tags: ['Authentication'] } },
    async (request, reply) => {
      const token = request.cookies[config.SESSION_COOKIE_NAME];
      if (token) {
        const { hashToken } = await import('../lib/security.js');
        await database.session.deleteMany({ where: { tokenHash: hashToken(token) } });
      }
      clearSessionCookie(reply, config);
      return reply.status(204).send();
    },
  );
}
