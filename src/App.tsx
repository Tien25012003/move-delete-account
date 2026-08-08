import './App.css';
import { DeleteAccountForm } from './DeleteAccountForm';

/**
 * Single source of truth for the store-listing facts on this page.
 * These must match the Google Play listing exactly.
 */
const APP = {
  name: 'Move',
  developer: 'Capsule Kaiba',
  packageId: 'com.capsulekaiba.move',
  supportEmail: 'support@capsulekaiba.com',
  lastUpdated: 'August 2026',
};

const STEPS = [
  {
    title: 'Open the Move app and sign in',
    body: 'Sign in with the account you want to delete. Deletion can only be requested from inside the account itself.',
  },
  {
    title: (
      <>
        Go to the <span className="ui-label">Settings</span> tab
      </>
    ),
    body: 'Tap your profile avatar on the far right of the bottom navigation bar.',
  },
  {
    title: (
      <>
        Scroll to the bottom and tap <span className="ui-label ui-label--danger">Delete Account</span>
      </>
    ),
    body: 'It is the last item on the Settings screen, below "Log Out".',
  },
  {
    title: (
      <>
        Confirm by tapping <span className="ui-label ui-label--danger">Delete</span> in the dialog
      </>
    ),
    body: 'A confirmation dialog warns you that the action is permanent. Tapping "Delete" submits the request; tapping "Cancel" stops it.',
    final: true,
  },
];

const DATA_ROWS: {
  item: string;
  status: 'deleted' | 'kept';
  detail: string;
}[] = [
  {
    item: 'Account profile — name, email address, phone number, password',
    status: 'deleted',
    detail: 'Permanently removed from our servers.',
  },
  {
    item: 'Profile photo / avatar',
    status: 'deleted',
    detail: 'The uploaded image file is removed from storage.',
  },
  {
    item: 'Group and team memberships',
    status: 'deleted',
    detail: 'You are removed from every group you belong to. Groups you created are transferred or removed along with your account.',
  },
];

function App() {
  return (
    <div className="page">
      <header className="masthead">
        <div className="shell masthead__inner">
          <img className="masthead__logo" src="/move-logo.png" alt={`${APP.name} app icon`} />
          <div>
            <p className="masthead__app">{APP.name}</p>
            <p className="masthead__dev">by {APP.developer}</p>
          </div>
        </div>
      </header>

      <main>
        <section className="shell hero">
          <span className="hero__eyebrow">Account deletion</span>
          <h1 className="hero__title">
            How to delete your {APP.name} account
          </h1>
          <p className="hero__lede">
            This page explains how to delete your {APP.name} account — from inside the app,{' '}
            <a href="#delete-here">directly on this page</a>, or by email — and what happens to your
            data afterwards. {APP.name} is published on Google Play by {APP.developer}.
          </p>
          <div className="hero__meta">
            <span className="chip">
              App: <strong>{APP.name}</strong>
            </span>
            <span className="chip">
              Developer: <strong>{APP.developer}</strong>
            </span>
            <span className="chip">
              Package: <strong>{APP.packageId}</strong>
            </span>
          </div>
        </section>

        <section className="shell section">
          <h2 className="section__title">Option 1: Delete from inside the app</h2>
          <p className="section__intro">
            If you still have {APP.name} installed, deletion takes four steps.
          </p>

          <div className="card">
            <ol className="steps">
              {STEPS.map((step, i) => (
                <li key={i} className={step.final ? 'steps__final' : undefined}>
                  <p className="step__title">{step.title}</p>
                  <p className="step__body">{step.body}</p>
                </li>
              ))}
            </ol>
          </div>

          <div className="callout callout--danger">
            <span className="callout__icon" aria-hidden="true">
              ⚠️
            </span>
            <p>
              <strong>This action is permanent and cannot be undone.</strong> Once the request is
              confirmed you are signed out immediately and your account can no longer be recovered.
              To use {APP.name} again you must create a new account.
            </p>
          </div>
        </section>

        <section className="shell section" id="delete-here">
          <h2 className="section__title">Option 2: Delete your account here</h2>
          <p className="section__intro">
            Sign in below with your {APP.name} credentials to delete your account straight from this
            page. Nothing is deleted until you confirm on the next step.
          </p>

          <DeleteAccountForm appName={APP.name} supportEmail={APP.supportEmail} />
        </section>

        <section className="shell section">
          <h2 className="section__title">Option 3: Request deletion by email</h2>
          <p className="section__intro">
            If you have forgotten your password or cannot use either option above, request deletion
            by email.
          </p>

          <div className="card">
            <p style={{ margin: 0 }}>
              Send a message with the subject <strong>“Delete my account”</strong> from the email
              address registered to your account to:
            </p>
            <a className="contact__mail" href={`mailto:${APP.supportEmail}?subject=Delete%20my%20account`}>
              {APP.supportEmail}
            </a>
            <p style={{ marginBottom: 0, color: 'var(--ink-muted)', fontSize: '0.95rem' }}>
              We verify that the request comes from the account owner, then delete the account within{' '}
              <strong>30 days</strong> and confirm by email.
            </p>
          </div>
        </section>

        <section className="shell section">
          <h2 className="section__title">What is deleted and what is kept</h2>
          <p className="section__intro">
            The table below lists every category of data associated with your {APP.name} account.
          </p>

          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th scope="col">Data</th>
                  <th scope="col">Outcome</th>
                  <th scope="col">Details</th>
                </tr>
              </thead>
              <tbody>
                {DATA_ROWS.map((row) => (
                  <tr key={row.item}>
                    <td>{row.item}</td>
                    <td>
                      <span className={`tag tag--${row.status}`}>
                        {row.status === 'deleted' ? 'Deleted' : 'Kept'}
                      </span>
                    </td>
                    <td style={{ color: 'var(--ink-muted)' }}>{row.detail}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="shell section">
          <h2 className="section__title">Retention period</h2>
          <div className="card">
            <ul className="plain-list">
              <li>
                <strong>Immediately.</strong> Your session is ended, your authentication tokens are
                revoked, your device is unregistered from push notifications, and your account stops
                being visible to other members.
              </li>
              <li>
                <strong>Within 30 days.</strong> Your personal data is permanently erased from our
                production databases and file storage.
              </li>
              <li>
                <strong>Within 90 days.</strong> Residual copies in encrypted backups expire on their
                normal rotation cycle and are overwritten.
              </li>
              <li>
                <strong>Retained beyond that.</strong> Only anonymised aggregate statistics and
                records we are legally required to keep — neither of which can identify you.
              </li>
            </ul>
          </div>

          <div className="callout callout--neutral">
            <span className="callout__icon" aria-hidden="true">
              ℹ️
            </span>
            <p>
              Deleting your {APP.name} account does not cancel any subscription purchased through
              Google Play. Manage those separately in the Google Play Store under{' '}
              <em>Payments &amp; subscriptions</em>.
            </p>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="shell">
          <p>
            {APP.name} — {APP.developer} ({APP.packageId})
          </p>
          <p>
            Questions about this page: <a href={`mailto:${APP.supportEmail}`}>{APP.supportEmail}</a>
          </p>
          <p>Last updated: {APP.lastUpdated}</p>
        </div>
      </footer>
    </div>
  );
}

export default App;
