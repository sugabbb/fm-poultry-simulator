import type { FastifyInstance } from 'fastify';
import type { AppConfig } from '../config.js';
import type { Database } from '../lib/db.js';
import { AppError, validationError } from '../lib/errors.js';
import { hashPassword, verifyPassword } from '../lib/security.js';
import { issueSession, requireUser, setSessionCookie } from '../lib/session.js';
import { accountUpdateSchema, passwordUpdateSchema } from '@/shared/contracts.js';

export function registerAccountRoutes(
  app: FastifyInstance,
  database: Database,
  config: AppConfig,
): void {
  app.patch('/api/v1/account', { schema: { tags: ['Account'] } }, async (request) => {
    const { user } = await requireUser(request, database, config);
    const parsed = accountUpdateSchema.safeParse(request.body);
    if (!parsed.success) throw validationError(parsed.error);
    if (parsed.data.email !== user.email) {
      if (
        !parsed.data.currentPassword ||
        !(await verifyPassword(parsed.data.currentPassword, user.passwordHash))
      ) {
        throw new AppError(422, 'VALIDATION_ERROR', 'The request is invalid.', {
          currentPassword: [
            'Current password is required and must be correct when changing email.',
          ],
        });
      }
    }
    const updated = await database.user.update({
      where: { id: user.id },
      data: { name: parsed.data.name, email: parsed.data.email },
    });
    return { data: { id: updated.id, name: updated.name, email: updated.email } };
  });

  app.put('/api/v1/account/password', { schema: { tags: ['Account'] } }, async (request, reply) => {
    const { user, sessionId } = await requireUser(request, database, config);
    const parsed = passwordUpdateSchema.safeParse(request.body);
    if (!parsed.success) throw validationError(parsed.error);
    if (!(await verifyPassword(parsed.data.currentPassword, user.passwordHash))) {
      throw new AppError(422, 'VALIDATION_ERROR', 'The request is invalid.', {
        currentPassword: ['Current password is incorrect.'],
      });
    }
    const passwordHash = await hashPassword(parsed.data.password);
    await database.$transaction([
      database.user.update({ where: { id: user.id }, data: { passwordHash } }),
      database.session.deleteMany({ where: { userId: user.id, id: { not: sessionId } } }),
      database.session.delete({ where: { id: sessionId } }),
    ]);
    const session = await issueSession(database, config, user.id, request.headers['user-agent']);
    setSessionCookie(reply, config, session.token, session.expiresAt);
    return reply.status(204).send();
  });
}
