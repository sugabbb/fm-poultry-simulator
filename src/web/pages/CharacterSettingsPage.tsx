import { useMutation } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import {
  characterCatalog,
  type CharacterAppearance,
  type CharacterProfile,
} from '@/shared/character.js';
import { AvatarPreview } from '../components/AvatarPreview.js';
import { apiRequest, ApiRequestError } from '../lib/api.js';
import { useSession } from '../lib/session.js';

type CatalogKey = Exclude<keyof typeof characterCatalog, never>;

export function CharacterSettingsPage() {
  const { session, setSession } = useSession();
  const [appearance, setAppearance] = useState<CharacterAppearance>(
    () =>
      session?.character ?? {
        displayName: '',
        skinTone: 'warm',
        hairStyle: 'short',
        hairColor: 'black',
        topColor: 'forest',
        trouserColor: 'navy',
        bootColor: 'brown',
        headwear: 'straw-hat',
      },
  );
  const [saved, setSaved] = useState(false);
  const mutation = useMutation({
    mutationFn: () =>
      apiRequest<CharacterProfile>('/api/v1/character', {
        method: 'PUT',
        body: JSON.stringify(appearance),
      }),
    onSuccess: (character) => {
      if (session) setSession({ ...session, character });
      setSaved(true);
    },
  });
  if (!session) return null;
  const set = <K extends keyof CharacterAppearance>(key: K, value: CharacterAppearance[K]) => {
    setSaved(false);
    setAppearance((current) => ({ ...current, [key]: value }));
  };
  const submit = (event: FormEvent) => {
    event.preventDefault();
    mutation.mutate();
  };
  const optionGroup = (title: string, key: CatalogKey, color = false) => {
    const options = characterCatalog[key];
    return (
      <fieldset className="option-group">
        <legend>{title}</legend>
        <div className="option-row">
          {Object.entries(options).map(([value, label]) => {
            const active = appearance[key] === value;
            return (
              <button
                key={value}
                type="button"
                className={`option-chip ${active ? 'active' : ''}`}
                onClick={() => set(key, value as never)}
                title={String(label)}
              >
                {color ? (
                  <span className="swatch" style={{ background: String(label) }} />
                ) : (
                  String(label)
                )}
              </button>
            );
          })}
        </div>
      </fieldset>
    );
  };
  return (
    <form className="settings-page" onSubmit={submit}>
      <div className="page-heading">
        <div>
          <span className="eyebrow">Settings</span>
          <h1>Farm keeper</h1>
          <p>Build the character who represents you in the poultry yard.</p>
        </div>
        <button className="button button-primary" disabled={mutation.isPending}>
          {mutation.isPending ? 'Saving…' : 'Save character'}
        </button>
      </div>
      <div className="character-layout">
        <aside className="character-preview-panel">
          <div className="preview-grid" />
          <AvatarPreview appearance={appearance} />
          <strong>{appearance.displayName || 'Your character'}</strong>
          <span>CATALOG 01 · FOUR-DIRECTION</span>
        </aside>
        <section className="panel character-options">
          <label>
            Character name
            <input
              value={appearance.displayName}
              onChange={(e) => set('displayName', e.target.value)}
              minLength={2}
              maxLength={32}
              required
            />
          </label>
          {optionGroup('Skin tone', 'skinTone', true)}
          {optionGroup('Hair style', 'hairStyle')}
          {optionGroup('Hair color', 'hairColor', true)}
          {optionGroup('Work shirt', 'topColor', true)}
          {optionGroup('Trousers', 'trouserColor', true)}
          {optionGroup('Boots', 'bootColor', true)}
          {optionGroup('Headwear', 'headwear')}
          {mutation.error && (
            <div className="notice notice-error">
              {mutation.error instanceof ApiRequestError
                ? mutation.error.body.detail
                : 'Unable to save character.'}
            </div>
          )}
          {saved && (
            <div className="notice notice-success">
              Character saved. Your farm yard has been updated.
            </div>
          )}
        </section>
      </div>
    </form>
  );
}
