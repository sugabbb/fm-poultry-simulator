import { access } from 'node:fs/promises';
import path from 'node:path';
import cookie from '@fastify/cookie';
import helmet from '@fastify/helmet';
import fastifyStatic from '@fastify/static';
import swagger from '@fastify/swagger';
import swaggerUi from '@fastify/swagger-ui';
import Fastify from 'fastify';
import type { AppConfig } from './config.js';
import type { Database } from './lib/db.js';
import { AppError, errorHandler } from './lib/errors.js';
import { registerAccountRoutes } from './routes/account.js';
import { registerAuthRoutes } from './routes/auth.js';
import { registerCharacterRoutes } from './routes/character.js';

export async function buildApp(database: Database, config: AppConfig) {
  const app = Fastify({
    logger: config.NODE_ENV === 'test' ? false : { level: config.LOG_LEVEL },
    trustProxy: true,
    bodyLimit: 64 * 1024,
  });
  await app.register(cookie);
  await app.register(helmet, {
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", 'data:', 'blob:'],
        connectSrc: [
          "'self'",
          ...(config.NODE_ENV === 'development' ? ['ws:', config.APP_ORIGIN] : []),
        ],
      },
    },
  });
  await app.register(swagger, {
    openapi: { info: { title: 'Poultry Farm Simulator API', version: '0.1.0' } },
  });
  await app.register(swaggerUi, { routePrefix: '/docs' });

  app.addHook('onRequest', (request, _reply, done) => {
    if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(request.method)) return done();
    const origin = request.headers.origin;
    if (origin && origin !== config.APP_ORIGIN) {
      return done(new AppError(403, 'ORIGIN_FORBIDDEN', 'Origin is not allowed.'));
    }
    done();
  });
  app.setErrorHandler(errorHandler);

  app.get('/health/live', { schema: { tags: ['System'] } }, () => ({ status: 'ok' }));
  app.get('/health/ready', { schema: { tags: ['System'] } }, async () => {
    await database.$queryRaw`SELECT 1`;
    return { status: 'ready' };
  });

  registerAuthRoutes(app, database, config);
  registerAccountRoutes(app, database, config);
  registerCharacterRoutes(app, database, config);

  if (config.NODE_ENV === 'production') {
    const webRoot = path.resolve(process.cwd(), 'dist/web');
    await access(path.join(webRoot, 'index.html'));
    await app.register(fastifyStatic, { root: webRoot, wildcard: false });
    app.setNotFoundHandler((request, reply) => {
      if (request.method === 'GET' && request.headers.accept?.includes('text/html')) {
        return reply.sendFile('index.html');
      }
      return reply
        .status(404)
        .send({ code: 'NOT_FOUND', detail: 'The requested resource was not found.' });
    });
  }
  return app;
}
