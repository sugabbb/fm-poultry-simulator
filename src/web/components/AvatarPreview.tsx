import { useEffect, useRef } from 'react';
import type { CharacterAppearance } from '@/shared/character.js';
import { drawAvatar } from '@/game/avatar.js';

export function AvatarPreview({ appearance }: { appearance: CharacterAppearance }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let frame = 0;
    let animation = 0;
    const render = () => {
      const canvas = canvasRef.current;
      const context = canvas?.getContext('2d');
      if (!canvas || !context) return;
      context.clearRect(0, 0, canvas.width, canvas.height);
      context.imageSmoothingEnabled = false;
      drawAvatar(context, appearance, 40, 16, 5, 'down', frame % 2);
    };
    render();
    animation = window.setInterval(() => {
      frame += 1;
      render();
    }, 350);
    return () => window.clearInterval(animation);
  }, [appearance]);
  return (
    <canvas ref={canvasRef} width={160} height={160} aria-label="Animated character preview" />
  );
}
