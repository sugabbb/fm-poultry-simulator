import { buildApp } from './app.js';
import { loadConfig } from './config.js';
import { createPrisma } from './lib/db.js';

const config = loadConfig();
const database = createPrisma(config.DATABASE_URL);
const app = await buildApp(database, config);

const shutdown = async () => {
  await app.close();
  await database.$disconnect();
};

process.on('SIGINT', () => void shutdown());
process.on('SIGTERM', () => void shutdown());

await app.listen({ host: config.HOST, port: config.PORT });
