import { useId, useRef, useState, type FormEvent } from 'react';
import { ApiError, deleteMyAccount, login, logout, type LoginResult } from './api';

type Stage = 'credentials' | 'confirm' | 'done';

type Props = {
  appName: string;
  supportEmail: string;
};

export function DeleteAccountForm({ appName, supportEmail }: Props) {
  const [stage, setStage] = useState<Stage>('credentials');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [acknowledged, setAcknowledged] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [account, setAccount] = useState<LoginResult['user'] | null>(null);

  /**
   * Tokens are held in a ref for the length of the flow only — never written to
   * localStorage, sessionStorage or a cookie, and cleared as soon as they are used.
   */
  const tokens = useRef<{ accessToken: string; refreshToken: string } | null>(null);

  const emailId = useId();
  const passwordId = useId();
  const ackId = useId();

  async function handleVerify(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setBusy(true);

    try {
      const result = await login(email, password);
      tokens.current = { accessToken: result.accessToken, refreshToken: result.refreshToken };
      setAccount(result.user);
      setPassword('');
      setStage('confirm');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete() {
    if (!tokens.current) return;

    setError(null);
    setBusy(true);

    const { accessToken, refreshToken } = tokens.current;

    try {
      await deleteMyAccount(accessToken);

      // Best effort — the account is already gone if this fails.
      await logout(accessToken, refreshToken).catch(() => {});

      tokens.current = null;
      setStage('done');
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'The account could not be deleted. Please try again or contact support.',
      );
    } finally {
      setBusy(false);
    }
  }

  function handleCancel() {
    tokens.current = null;
    setAccount(null);
    setAcknowledged(false);
    setError(null);
    setPassword('');
    setStage('credentials');
  }

  // ── Success ───────────────────────────────────────────────────────────────

  if (stage === 'done') {
    return (
      <div className="card form-card" role="status" aria-live="polite">
        <div className="result result--success">
          <span className="result__icon" aria-hidden="true">
            ✓
          </span>
          <div>
            <p className="result__title">Your account has been deleted</p>
            <p className="result__body">
              The {appName} account for <strong>{account?.email}</strong> no longer exists. You have
              been signed out on every device. If you still have {appName} installed, you can
              uninstall it — signing in with these details will no longer work.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // ── Confirmation ──────────────────────────────────────────────────────────

  if (stage === 'confirm') {
    return (
      <div className="card form-card">
        <p className="form-card__verified">
          Signed in as <strong>{account?.name}</strong> ({account?.email})
        </p>

        <div className="callout callout--danger" style={{ marginTop: 0 }}>
          <span className="callout__icon" aria-hidden="true">
            ⚠️
          </span>
          <p>
            <strong>
              If you delete your account here, you will no longer be able to log in to the {appName}{' '}
              app.
            </strong>{' '}
            This is permanent and cannot be undone. Your profile, groups, messages and Move requests
            are removed, and reinstalling the app will not bring them back — you would have to create
            a brand new account.
          </p>
        </div>

        <label className="ack" htmlFor={ackId}>
          <input
            id={ackId}
            type="checkbox"
            checked={acknowledged}
            onChange={(e) => setAcknowledged(e.target.checked)}
            disabled={busy}
          />
          <span>
            I understand that my {appName} account will be permanently deleted and that I will not be
            able to log in again.
          </span>
        </label>

        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}

        <div className="form-actions">
          <button
            type="button"
            className="btn btn--danger"
            disabled={!acknowledged || busy}
            onClick={handleDelete}
          >
            {busy ? 'Deleting…' : 'Permanently delete my account'}
          </button>
          <button type="button" className="btn btn--ghost" disabled={busy} onClick={handleCancel}>
            Cancel
          </button>
        </div>
      </div>
    );
  }

  // ── Credentials ───────────────────────────────────────────────────────────

  return (
    <form className="card form-card" onSubmit={handleVerify}>
      <div className="callout callout--danger" style={{ marginTop: 0 }}>
        <span className="callout__icon" aria-hidden="true">
          ⚠️
        </span>
        <p>
          <strong>
            If you delete your account here, you will no longer be able to log in to the {appName}{' '}
            app.
          </strong>{' '}
          Deletion is permanent and cannot be undone. Only continue if you are sure.
        </p>
      </div>

      <p className="form-card__intro">
        Enter the email address and password you use for {appName}. We use them once, to confirm you
        own the account — they are not stored.
      </p>

      <div className="field">
        <label htmlFor={emailId}>Email address</label>
        <input
          id={emailId}
          type="email"
          required
          autoComplete="username"
          placeholder="you@example.com"
          value={email}
          disabled={busy}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>

      <div className="field">
        <label htmlFor={passwordId}>Password</label>
        <input
          id={passwordId}
          type="password"
          required
          autoComplete="current-password"
          placeholder="Your Move password"
          value={password}
          disabled={busy}
          onChange={(e) => setPassword(e.target.value)}
        />
      </div>

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}

      <div className="form-actions">
        <button type="submit" className="btn btn--danger" disabled={busy || !email || !password}>
          {busy ? 'Checking…' : 'Continue to delete my account'}
        </button>
      </div>

      <p className="form-card__foot">
        Forgotten your password? Reset it in the {appName} app first, or email{' '}
        <a href={`mailto:${supportEmail}?subject=Delete%20my%20account`}>{supportEmail}</a>.
      </p>
    </form>
  );
}
