import { useMutation } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import type { SessionContext } from '@/shared/contracts.js';
import { apiRequest, ApiRequestError } from '../lib/api.js';
import { useSession } from '../lib/session.js';

export function LoginPage() {
  const { session, setSession } = useSession();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  const login = useMutation({
    mutationFn: () =>
      apiRequest<SessionContext>('/api/v1/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      }),
    onSuccess: (data) => {
      setSession(data);
      const destination = (location.state as { from?: string } | null)?.from ?? '/simulator';
      void navigate(destination, { replace: true });
    },
  });
  if (session) return <Navigate to="/simulator" replace />;
  const submit = (event: FormEvent) => {
    event.preventDefault();
    login.mutate();
  };
  return (
    <main className="login-page">
      <section className="login-story">
        <div className="story-badge">POULTRY OPERATIONS · VIRTUAL FARM</div>
        <h1>Step into your farm.</h1>
        <p>Configure your farm keeper and explore a focused virtual poultry yard.</p>
        <div className="story-grid">
          <span>01</span>
          <p>One secure farm account</p>
          <span>02</span>
          <p>Your own modular character</p>
          <span>03</span>
          <p>A simulator ready to grow</p>
        </div>
      </section>
      <section className="login-panel">
        <form className="auth-card" onSubmit={submit}>
          <div className="eyebrow">Welcome back</div>
          <h2>Sign in to your farm</h2>
          <label>
            Email
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
          </label>
          <label>
            Password
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
          </label>
          {login.error && (
            <div className="notice notice-error">
              {login.error instanceof ApiRequestError
                ? login.error.body.detail
                : 'Unable to sign in.'}
            </div>
          )}
          <button className="button button-primary button-wide" disabled={login.isPending}>
            {login.isPending ? 'Signing in…' : 'Enter farm'}
          </button>
          <p className="form-note">Accounts are provisioned by the farm administrator.</p>
        </form>
      </section>
    </main>
  );
}
