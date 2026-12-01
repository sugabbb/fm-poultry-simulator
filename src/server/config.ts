import 'dotenv/config';
import { z } from 'zod';

const configSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  HOST: z.string().default('127.0.0.1'),
  PORT: z.coerce.number().int().positive().default(3000),
  APP_ORIGIN: z.string().url().default('http://localhost:5173'),
  DATABASE_URL: z.string().min(1),
  SESSION_COOKIE_NAME: z.string().min(1).default('fm_simulator_session'),
  SESSION_TTL_DAYS: z.coerce.number().int().min(1).max(30).default(7),
  LOG_LEVEL: z.string().default('info'),
});

export type AppConfig = z.infer<typeof configSchema>;

export function loadConfig(
  overrides: Partial<Record<keyof AppConfig, string | number>> = {},
): AppConfig {
  return configSchema.parse({ ...process.env, ...overrides });
}
