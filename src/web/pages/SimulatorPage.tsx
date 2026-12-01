import { SimulatorCanvas } from '../components/SimulatorCanvas.js';
import { useSession } from '../lib/session.js';

export function SimulatorPage() {
  const { session } = useSession();
  if (!session) return null;
  return (
    <div className="simulator-page">
      <div className="page-heading simulator-heading">
        <div>
          <span className="eyebrow">Farm yard</span>
          <h1>Good day, {session.character.displayName}</h1>
        </div>
        <div className="controls-hint">
          <kbd>WASD</kbd>
          <span>or</span>
          <kbd>↑ ↓ ← →</kbd>
          <span>to move</span>
        </div>
      </div>
      <section className="game-frame">
        <SimulatorCanvas appearance={session.character} farmName={session.farm.name} />
        <div className="game-status">
          <span className="live-dot" />
          Inside {session.farm.code}
          <span>Desktop movement sandbox</span>
        </div>
      </section>
    </div>
  );
}
