import { useMutation } from '@tanstack/react-query';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { apiRequest } from '../lib/api.js';
import { useSession } from '../lib/session.js';

export function AppShell() {
  const { session, setSession } = useSession();
  const navigate = useNavigate();
  const logout = useMutation({
    mutationFn: () => apiRequest<void>('/api/v1/auth/logout', { method: 'POST' }),
    onSettled: () => {
      setSession(null);
      void navigate('/login', { replace: true });
    },
  });
  if (!session) return null;
  return (
    <div className="app-shell">
      <header className="topbar">
        <NavLink to="/simulator" className="brand">
          <span className="brand-mark">PB</span>
          <span>
            <strong>{session.farm.name}</strong>
            <small>Poultry simulator</small>
          </span>
        </NavLink>
        <nav aria-label="Main navigation">
          <NavLink to="/simulator">Farm yard</NavLink>
          <NavLink to="/settings/character">Character</NavLink>
          <NavLink to="/settings/account">Account</NavLink>
        </nav>
        <button
          className="button button-ghost"
          type="button"
          onClick={() => logout.mutate()}
          disabled={logout.isPending}
        >
          Log out
        </button>
      </header>
      <main className="app-main">
        <Outlet />
      </main>
    </div>
  );
}
