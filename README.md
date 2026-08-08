# Move — Account Deletion page

Single-page React site that satisfies Google Play's **account deletion URL** requirement for the
**Move** app (`com.capsulekaiba.move`) by **Capsule Kaiba**.

The page covers all three Play requirements:

1. Refers to the app and developer name shown on the store listing (masthead, hero chips, footer).
2. Prominently features the steps to request deletion (numbered step list, above the fold).
3. Specifies which data is deleted vs. kept, plus the retention period.

Three deletion routes are offered: **Option 1** in-app, **Option 2** a self-service form on this
page, **Option 3** by email.

## The self-service form (Option 2)

`src/DeleteAccountForm.tsx` is a three-stage flow against the live Move backend:

| Stage | Call | Notes |
| --- | --- | --- |
| `credentials` | `POST /login` | Verifies ownership. Backend error messages are surfaced verbatim. |
| `confirm` | — | Shows the verified account, the "you will no longer be able to log in" warning, and a required acknowledgement checkbox. Nothing has been deleted yet. |
| `done` | `POST /users/delete-my-account` then best-effort `POST /logout` | Irreversible. |

Credential handling: the password is cleared from state as soon as login succeeds, and the access /
refresh tokens live in a `useRef` for the duration of the flow only — never `localStorage`,
`sessionStorage` or a cookie.

## Stack

Vite + React 19 + TypeScript. No runtime dependencies beyond React. Palette and typography are
lifted from `MOVE-app-v2/src/utils/theme/colors.ts` and `src/assets/fonts` so the page matches
the app.

## Develop

```sh
bun install
bun run dev      # http://localhost:5173
bun run build    # type-check + emit to dist/
bun run preview
```

## Editing the content

All store-listing facts live in the `APP` constant at the top of `src/App.tsx`:

```ts
const APP = {
  name: 'Move',
  developer: 'Capsule Kaiba',
  packageId: 'com.capsulekaiba.move',
  supportEmail: 'support@capsulekaiba.com',
  lastUpdated: 'August 2026',
};
```

The step list (`STEPS`) and the data table (`DATA_ROWS`) are plain arrays below it.

The backend is set by `VITE_API_BASE_URL` in `.env`, defaulting to production:

```
VITE_API_BASE_URL=https://move-backend-prod.onrender.com/api/v1
```

> **Before publishing:**
>
> - Confirm `supportEmail` is a real, monitored inbox.
> - Confirm the 30/90-day retention windows match what `POST /users/delete-my-account` and your
>   backup policy actually do.
> - **The app currently points at the dev backend** (`MOVE-app-v2/src/screens/config/servers.ts`
>   exports `SERVER = SERVER_DEV`), while this page points at production. Accounts created against
>   dev will not be found here. Ship the app on `SERVER_PRODUCTION`, or repoint this page.
> - Consider rate-limiting `POST /login` server-side — this page exposes it to a public browser
>   origin, and the backend currently sends `Access-Control-Allow-Origin: *`. Narrowing that to
>   this page's origin would be tighter.

## Deploy

`bun run build` produces a fully static `dist/`. Drop it on any static host (Vercel, Netlify,
Cloudflare Pages, GitHub Pages), then paste the resulting URL into
Play Console → **App content → Data safety → Account deletion URL**.

The steps described on the page mirror the in-app flow in
`MOVE-app-v2/src/screens/setting/SettingScreen.tsx` — if that flow changes, update `STEPS`.
