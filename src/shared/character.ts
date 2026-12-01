import { z } from 'zod';

export const characterCatalog = {
  skinTone: {
    fair: '#f3c9a5',
    warm: '#d99a67',
    tan: '#af6f43',
    deep: '#74452f',
  },
  hairStyle: {
    short: 'Short',
    crop: 'Crop',
    ponytail: 'Ponytail',
    bun: 'Bun',
  },
  hairColor: {
    black: '#201b1a',
    brown: '#5c3524',
    auburn: '#8b422b',
    gray: '#7d7d78',
  },
  topColor: {
    forest: '#2f7358',
    sky: '#3978a8',
    clay: '#b95f3e',
    cream: '#e5d8b0',
  },
  trouserColor: {
    navy: '#263b52',
    charcoal: '#343a3c',
    khaki: '#7f704d',
  },
  bootColor: {
    brown: '#5f3a24',
    black: '#292b2d',
    yellow: '#bd8c24',
  },
  headwear: {
    none: 'None',
    cap: 'Cap',
    'straw-hat': 'Straw hat',
    bandana: 'Bandana',
  },
} as const;

const enumFromKeys = <T extends Record<string, unknown>>(values: T) =>
  z.enum(Object.keys(values) as [keyof T & string, ...(keyof T & string)[]]);

export const characterSchema = z.object({
  displayName: z.string().trim().min(2).max(32),
  skinTone: enumFromKeys(characterCatalog.skinTone),
  hairStyle: enumFromKeys(characterCatalog.hairStyle),
  hairColor: enumFromKeys(characterCatalog.hairColor),
  topColor: enumFromKeys(characterCatalog.topColor),
  trouserColor: enumFromKeys(characterCatalog.trouserColor),
  bootColor: enumFromKeys(characterCatalog.bootColor),
  headwear: enumFromKeys(characterCatalog.headwear),
});

export type CharacterAppearance = z.infer<typeof characterSchema>;
export type CharacterProfile = CharacterAppearance & {
  id: string;
  catalogVersion: number;
  updatedAt: string;
};

export const defaultAppearance: CharacterAppearance = {
  displayName: 'Farm Keeper',
  skinTone: 'warm',
  hairStyle: 'short',
  hairColor: 'black',
  topColor: 'forest',
  trouserColor: 'navy',
  bootColor: 'brown',
  headwear: 'straw-hat',
};
