import { describe, expect, it } from 'vitest';
import { characterSchema, defaultAppearance } from '@/shared/character.js';
import { accountUpdateSchema, passwordSchema } from '@/shared/contracts.js';

describe('shared contracts', () => {
  it('accepts the complete starter character', () => {
    expect(characterSchema.parse(defaultAppearance)).toEqual(defaultAppearance);
  });

  it('rejects catalog values that the renderer does not own', () => {
    expect(() => characterSchema.parse({ ...defaultAppearance, headwear: 'cowboy-hat' })).toThrow();
  });

  it('normalizes account email addresses', () => {
    const result = accountUpdateSchema.parse({
      name: 'Bagus Pribadi',
      email: ' BAGUS@EXAMPLE.COM ',
    });
    expect(result.email).toBe('bagus@example.com');
  });

  it('requires long passwords containing letters and numbers', () => {
    expect(passwordSchema.safeParse('onlyletterslong').success).toBe(false);
    expect(passwordSchema.safeParse('farm-secure-2026').success).toBe(true);
  });
});
