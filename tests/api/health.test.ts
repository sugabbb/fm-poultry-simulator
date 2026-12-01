import { afterEach, describe, expect, it } from 'vitest';
import { buildApp } from '@/server/app.js';
import { loadConfig } from '@/server/config.js';
import type { Database } from '@/server/lib/db.js';

const apps: Awaited<ReturnType<typeof buildApp>>[] = [];
afterEach(async () => {
  await Promise.all(apps.splice(0).map((app) => app.close()));
});

function fakeDatabase() {
  return { $queryRaw: () => Promise.resolve([{ '?column?': 1 }]) } as unknown as Database;
}

describe('system API', () => {
  it('reports liveness and database readiness', async () => {
    const app = await buildApp(
      fakeDatabase(),
      loadConfig({ NODE_ENV: 'test', DATABASE_URL: 'postgresql://unused' }),
    );
    apps.push(app);
    expect((await app.inject({ url: '/health/live' })).json()).toEqual({ status: 'ok' });
    expect((await app.inject({ url: '/health/ready' })).json()).toEqual({ status: 'ready' });
  });

  it('rejects cross-origin state changes before route handling', async () => {
    const app = await buildApp(
      fakeDatabase(),
      loadConfig({ NODE_ENV: 'test', DATABASE_URL: 'postgresql://unused' }),
    );
    apps.push(app);
    const response = await app.inject({
      method: 'POST',
      url: '/api/v1/auth/logout',
      headers: { origin: 'https://attacker.example' },
    });
    expect(response.statusCode).toBe(403);
    expect(response.json<{ code: string }>().code).toBe('ORIGIN_FORBIDDEN');
  });
});
