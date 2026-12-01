import type { FastifyInstance } from 'fastify';
import type { AppConfig } from '../config.js';
import type { Database } from '../lib/db.js';
import { validationError } from '../lib/errors.js';
import { requireUser } from '../lib/session.js';
import { characterData } from '../lib/serializers.js';
import { characterSchema } from '@/shared/character.js';

export function registerCharacterRoutes(
  app: FastifyInstance,
  database: Database,
  config: AppConfig,
): void {
  app.get('/api/v1/character', { schema: { tags: ['Character'] } }, async (request) => {
    const { user } = await requireUser(request, database, config);
    if (!user.characterProfile) throw new Error('Character profile is missing');
    return { data: characterData(user.characterProfile) };
  });

  app.put('/api/v1/character', { schema: { tags: ['Character'] } }, async (request) => {
    const { user } = await requireUser(request, database, config);
    const parsed = characterSchema.safeParse(request.body);
    if (!parsed.success) throw validationError(parsed.error);
    const profile = await database.characterProfile.update({
      where: { userId: user.id },
      data: { ...parsed.data, catalogVersion: 1 },
    });
    return { data: characterData(profile) };
  });
}
