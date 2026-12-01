import { createInterface } from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import { defaultAppearance } from '@/shared/character.js';
import { emailSchema, passwordSchema } from '@/shared/contracts.js';
import { loadConfig } from '../config.js';
import { createPrisma } from '../lib/db.js';
import { hashPassword } from '../lib/security.js';

const rl = createInterface({ input, output });
const config = loadConfig();
const database = createPrisma(config.DATABASE_URL);

try {
  const name = (await rl.question('Account name: ')).trim();
  const email = emailSchema.parse(await rl.question('Email: '));
  const farmName = (await rl.question('Farm name: ')).trim();
  const farmCode = (await rl.question('Farm code: '))
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, '-');
  const password = passwordSchema.parse(await rl.question('Initial password (input is visible): '));
  if (name.length < 2 || farmName.length < 2 || farmCode.length < 2) {
    throw new Error('Account name, farm name, and farm code must contain at least two characters.');
  }
  const passwordHash = await hashPassword(password);
  const user = await database.$transaction(async (tx) => {
    const farm = await tx.farm.create({ data: { name: farmName, code: farmCode } });
    return tx.user.create({
      data: {
        farmId: farm.id,
        name,
        email,
        passwordHash,
        characterProfile: { create: { ...defaultAppearance, displayName: name.slice(0, 32) } },
      },
    });
  });
  output.write(`Created account ${user.email} (${user.id}).\n`);
} finally {
  rl.close();
  await database.$disconnect();
}
