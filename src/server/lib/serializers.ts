import type { CharacterProfile as DbCharacter, Farm, User } from '@/generated/prisma/client.js';
import type { SessionContext } from '@/shared/contracts.js';
import type { CharacterProfile } from '@/shared/character.js';

export function characterData(profile: DbCharacter): CharacterProfile {
  return {
    id: profile.id,
    displayName: profile.displayName,
    skinTone: profile.skinTone as CharacterProfile['skinTone'],
    hairStyle: profile.hairStyle as CharacterProfile['hairStyle'],
    hairColor: profile.hairColor as CharacterProfile['hairColor'],
    topColor: profile.topColor as CharacterProfile['topColor'],
    trouserColor: profile.trouserColor as CharacterProfile['trouserColor'],
    bootColor: profile.bootColor as CharacterProfile['bootColor'],
    headwear: profile.headwear as CharacterProfile['headwear'],
    catalogVersion: profile.catalogVersion,
    updatedAt: profile.updatedAt.toISOString(),
  };
}

export function sessionData(
  user: User & { farm: Farm; characterProfile: DbCharacter | null },
): SessionContext {
  if (!user.characterProfile) throw new Error('User has no character profile');
  return {
    user: { id: user.id, name: user.name, email: user.email },
    farm: {
      id: user.farm.id,
      name: user.farm.name,
      code: user.farm.code,
      timezone: user.farm.timezone,
    },
    character: characterData(user.characterProfile),
  };
}
