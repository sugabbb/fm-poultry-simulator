import { characterCatalog, type CharacterAppearance } from '@/shared/character.js';

export type Facing = 'down' | 'left' | 'right' | 'up';

export function drawAvatar(
  context: CanvasRenderingContext2D,
  appearance: CharacterAppearance,
  originX: number,
  originY: number,
  scale: number,
  facing: Facing,
  step = 0,
): void {
  const skin = characterCatalog.skinTone[appearance.skinTone];
  const hair = characterCatalog.hairColor[appearance.hairColor];
  const shirt = characterCatalog.topColor[appearance.topColor];
  const trousers = characterCatalog.trouserColor[appearance.trouserColor];
  const boots = characterCatalog.bootColor[appearance.bootColor];
  const px = (x: number, y: number, width: number, height: number, color: string) => {
    context.fillStyle = color;
    context.fillRect(originX + x * scale, originY + y * scale, width * scale, height * scale);
  };
  const legShift = step ? 1 : 0;
  px(3, 21, 10, 2, 'rgba(19, 34, 29, .25)');
  px(4 + legShift, 17, 3, 4, trousers);
  px(9 - legShift, 17, 3, 4, trousers);
  px(3 + legShift, 20, 4, 2, boots);
  px(9 - legShift, 20, 4, 2, boots);
  px(3, 10, 10, 8, shirt);
  px(2, 11 + legShift, 2, 6, skin);
  px(12, 11 + (1 - legShift), 2, 6, skin);
  px(4, 7, 8, 5, skin);

  if (facing !== 'up') {
    const eyeColor = '#2b2523';
    if (facing === 'left') px(4, 9, 1, 1, eyeColor);
    else if (facing === 'right') px(11, 9, 1, 1, eyeColor);
    else {
      px(6, 9, 1, 1, eyeColor);
      px(9, 9, 1, 1, eyeColor);
    }
  }

  px(4, 5, 8, 3, hair);
  if (appearance.hairStyle === 'crop') px(5, 4, 6, 1, hair);
  if (appearance.hairStyle === 'ponytail') px(facing === 'left' ? 10 : 11, 7, 2, 5, hair);
  if (appearance.hairStyle === 'bun') px(7, 3, 3, 3, hair);
  if (facing === 'up') px(4, 7, 8, 4, hair);

  if (appearance.headwear === 'cap') {
    px(4, 4, 8, 2, '#315b88');
    px(facing === 'left' ? 3 : 9, 6, 4, 1, '#315b88');
  } else if (appearance.headwear === 'straw-hat') {
    px(2, 4, 12, 2, '#d4aa4d');
    px(5, 2, 6, 3, '#e2bc62');
    px(5, 4, 6, 1, '#76502d');
  } else if (appearance.headwear === 'bandana') {
    px(4, 5, 8, 2, '#a64232');
    px(facing === 'right' ? 3 : 11, 6, 2, 3, '#a64232');
  }
}

export function avatarCanvas(
  appearance: CharacterAppearance,
  facing: Facing,
  step: number,
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 32;
  canvas.height = 48;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas is unavailable');
  context.imageSmoothingEnabled = false;
  drawAvatar(context, appearance, 0, 0, 2, facing, step);
  return canvas;
}
