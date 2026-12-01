import { useMutation } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import type { Account } from '@/shared/contracts.js';
import { apiRequest, ApiRequestError, fieldError } from '../lib/api.js';
import { useSession } from '../lib/session.js';

export function AccountSettingsPage() {
  const { session, setSession } = useSession();
  const [name, setName] = useState(session?.user.name ?? '');
  const [email, setEmail] = useState(session?.user.email ?? '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [oldPassword, setOldPassword] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [profileSaved, setProfileSaved] = useState(false);
  const [passwordSaved, setPasswordSaved] = useState(false);

  const profile = useMutation({
    mutationFn: () =>
      apiRequest<Account>('/api/v1/account', {
        method: 'PATCH',
        body: JSON.stringify({ name, email, ...(currentPassword ? { currentPassword } : {}) }),
      }),
    onSuccess: (user) => {
      if (session) setSession({ ...session, user });
      setCurrentPassword('');
      setProfileSaved(true);
    },
  });
  const passwordMutation = useMutation({
    mutationFn: () =>
      apiRequest<void>('/api/v1/account/password', {
        method: 'PUT',
        body: JSON.stringify({
          currentPassword: oldPassword,
          password,
          passwordConfirmation: confirmation,
        }),
      }),
    onSuccess: () => {
      setOldPassword('');
      setPassword('');
      setConfirmation('');
      setPasswordSaved(true);
    },
  });
  if (!session) return null;
  const submitProfile = (event: FormEvent) => {
    event.preventDefault();
    setProfileSaved(false);
    profile.mutate();
  };
  const submitPassword = (event: FormEvent) => {
    event.preventDefault();
    setPasswordSaved(false);
    passwordMutation.mutate();
  };
  return (
    <div className="settings-page">
      <div className="page-heading">
        <div>
          <span className="eyebrow">Settings</span>
          <h1>Account & security</h1>
          <p>Manage your identity and sign-in credentials.</p>
        </div>
      </div>
      <div className="settings-grid">
        <form className="panel" onSubmit={submitProfile}>
          <div className="panel-title">
            <div>
              <h2>Profile</h2>
              <p>Your account identity inside the simulator.</p>
            </div>
            <span className="panel-index">01</span>
          </div>
          <label>
            Full name
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              minLength={2}
              maxLength={100}
            />
          </label>
          <label>
            Email
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </label>
          {email.toLowerCase() !== session.user.email && (
            <label>
              Current password<small>Required to change your email.</small>
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                autoComplete="current-password"
              />
            </label>
          )}
          {profile.error && (
            <div className="notice notice-error">
              {fieldError(profile.error, 'currentPassword') ??
                (profile.error instanceof ApiRequestError
                  ? profile.error.body.detail
                  : 'Unable to save profile.')}
            </div>
          )}
          {profileSaved && <div className="notice notice-success">Profile saved.</div>}
          <div className="panel-actions">
            <button className="button button-primary" disabled={profile.isPending}>
              Save profile
            </button>
          </div>
        </form>
        <aside className="panel farm-card">
          <div className="panel-title">
            <div>
              <h2>Farm assignment</h2>
              <p>This account belongs to one poultry farm.</p>
            </div>
            <span className="panel-index">FARM</span>
          </div>
          <dl>
            <div>
              <dt>Farm</dt>
              <dd>{session.farm.name}</dd>
            </div>
            <div>
              <dt>Code</dt>
              <dd>{session.farm.code}</dd>
            </div>
            <div>
              <dt>Timezone</dt>
              <dd>{session.farm.timezone}</dd>
            </div>
            <div>
              <dt>Livestock scope</dt>
              <dd>
                <span className="scope-pill">Poultry only</span>
              </dd>
            </div>
          </dl>
        </aside>
        <form className="panel panel-wide" onSubmit={submitPassword}>
          <div className="panel-title">
            <div>
              <h2>Change password</h2>
              <p>Changing your password signs out every other active session.</p>
            </div>
            <span className="panel-index">02</span>
          </div>
          <div className="form-columns">
            <label>
              Current password
              <input
                type="password"
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
            </label>
            <label>
              New password<small>At least 12 characters with letters and numbers.</small>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password"
                required
                minLength={12}
              />
            </label>
            <label>
              Confirm new password
              <input
                type="password"
                value={confirmation}
                onChange={(e) => setConfirmation(e.target.value)}
                autoComplete="new-password"
                required
              />
            </label>
          </div>
          {passwordMutation.error && (
            <div className="notice notice-error">
              {fieldError(passwordMutation.error, 'currentPassword') ??
                fieldError(passwordMutation.error, 'passwordConfirmation') ??
                (passwordMutation.error instanceof ApiRequestError
                  ? passwordMutation.error.body.detail
                  : 'Unable to change password.')}
            </div>
          )}
          {passwordSaved && (
            <div className="notice notice-success">
              Password changed and other sessions revoked.
            </div>
          )}
          <div className="panel-actions">
            <button className="button button-primary" disabled={passwordMutation.isPending}>
              Update password
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
