import { useEffect, useRef, useState } from 'react';
import type { CharacterAppearance } from '@/shared/character.js';

export function SimulatorCanvas({
  appearance,
  farmName,
}: {
  appearance: CharacterAppearance;
  farmName: string;
}) {
  const host = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string>();
  useEffect(() => {
    let disposed = false;
    let game: { destroy: (removeCanvas: boolean) => void } | undefined;
    void import('@/game/simulator.js')
      .then(({ createSimulatorGame }) => {
        if (!disposed && host.current)
          game = createSimulatorGame(host.current, appearance, farmName);
      })
      .catch(() => setError('The simulator could not be loaded. Refresh the page to try again.'));
    return () => {
      disposed = true;
      game?.destroy(true);
    };
  }, [appearance, farmName]);
  if (error) return <div className="notice notice-error">{error}</div>;
  return <div ref={host} className="game-host" aria-label="Poultry farm movement simulator" />;
}
