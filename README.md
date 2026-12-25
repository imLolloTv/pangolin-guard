# Pangolin Guard

Zero-dependency PWA lock screen and session guard for web applications protected by the [Pangolin](https://github.com/fosrl/pangolin) reverse proxy.

## How It Works

When a web app is installed as a standalone PWA behind Pangolin SSO:

1. Once the Pangolin session expires, background `fetch()` calls fail with `401`/`403`, HTML login redirects, or CORS errors.
2. Performing a full-page redirect inside a standalone PWA breaks app state and OAuth/Passkey flows.
3. **Pangolin Guard** intercepts global `window.fetch` calls and polls a lightweight JSON health endpoint. When unauthorized, it renders an isolated **Shadow DOM** lock screen overlay (with automatic re-attachment against SPA/SSR hydration).
4. Clicking **Sign in with Pangolin** opens an external browser tab to your app's auth endpoint. After authentication, `/auth-callback.html` notifies the PWA via `BroadcastChannel`, `window.postMessage`, and `localStorage`, unlocking the overlay immediately without a full reload.

## Quick Start

### 1. Deploy Pangolin Guard

Expose `pangolin-guard` on a public (unauthenticated) Pangolin resource, e.g. `https://guard.example.com`.

```yaml
services:
  pangolin-guard:
    image: ghcr.io/imlollotv/pangolin-guard:latest
    container_name: pangolin-guard
    restart: unless-stopped
    ports:
      - "${HOST_PORT:-8080}:80"
    environment:
      PORT: "${PORT:-80}"
      CORS_ALLOW_ORIGIN: "${CORS_ALLOW_ORIGIN:-*}"
      ENABLE_DEMO: "${ENABLE_DEMO:-true}"
      FALLBACK_REDIRECT_URL: "${FALLBACK_REDIRECT_URL:-}"
    mem_limit: 32m
    cpus: 0.1
```

Exposed endpoints:
- `GET /pangolin-guard.js` — standalone IIFE client bundle
- `GET /auth-callback.html` — post-login callback page
- `GET /health` — JSON healthcheck (`{"status":"healthy","service":"pangolin-guard"}`)
- `GET /ui` (aliases: `/demo`, `/demo.html`, `/preview`) — interactive UI playground (when `ENABLE_DEMO=true`)

### 2. Add to Your PWA

Include the script in your app's `<head>` (`index.html`, `app/layout.tsx`, etc.):

```html
<script
  src="https://guard.example.com/pangolin-guard.js"
  data-app-name="My App"
  data-health-url="/api/health"
  data-auth-url="/auth-callback.html"
></script>
```

> **Note:** `data-health-url` must point to a protected endpoint on your app that returns JSON (`Content-Type: application/json`) when authenticated. `data-auth-url` should point to a protected route on your app that serves (or redirects to) `auth-callback.html` after Pangolin SSO completes.

## Environment Variables

See [`.env.example`](.env.example). All variables are validated on container/server startup.

### Server Settings

| Variable | Default | Description |
| :--- | :--- | :--- |
| `PORT` | `80` (Docker) / `3333` (Bun) | HTTP listen port (`1`–`65535`). |
| `HOST_PORT` | `8080` | Host port mapped in `docker-compose.yml`. |
| `CORS_ALLOW_ORIGIN` | `*` | Value for the `Access-Control-Allow-Origin` response header. |
| `ENABLE_DEMO` | `true` | Expose `/ui`, `/demo`, `/demo.html`, `/preview` (`true` or `false`). |
| `FALLBACK_REDIRECT_URL` | *(empty)* | Optional `http://` or `https://` URL for HTTP 302 redirect on unknown routes. When empty, unknown routes return `404`. |

### Global Client Defaults (Injected into `/pangolin-guard.js` & `/auth-callback.html`)

Every `<script data-*>` option can be configured globally via environment variables (ideal for localization or shared defaults across multiple PWAs). Per-app `data-*` attributes and `window.PangolinGuardConfig` always take precedence.

| Variable | Corresponding `data-*` | Default |
| :--- | :--- | :--- |
| `GUARD_APP_NAME` | `data-app-name` | `document.title` |
| `GUARD_SUB_TITLE` | `data-sub-title` | `Protected Access // Pangolin SSO` |
| `GUARD_DESCRIPTION` | `data-description` | Standard English message |
| `GUARD_LOGO_URL` | `data-logo-url` | Built-in shield SVG |
| `GUARD_LOGIN_LABEL` | `data-login-label` | `Sign in with Pangolin` |
| `GUARD_REOPEN_LABEL` | `data-reopen-label` | `Reopen sign-in tab` |
| `GUARD_RETRY_LABEL` | `data-retry-label` | `Verify session` |
| `GUARD_CHECKING_LABEL` | `data-checking-label` | `Checking session...` |
| `GUARD_FOOTER_TEXT` | `data-footer-text` | `Protected by Pangolin SSO` |
| `GUARD_HEALTH_URL` | `data-health-url` | `/api/health` |
| `GUARD_AUTH_URL` | `data-auth-url` | `/auth-callback.html` |
| `GUARD_STORAGE_KEY` | `data-storage-key` | `pangolin_auth_event` |
| `GUARD_BROADCAST_CHANNEL` | `data-broadcast-channel` | `pangolin_auth` |
| `GUARD_POLL_INTERVAL` | `data-poll-interval` | `15000` |
| `GUARD_AUTH_POLL_INTERVAL` | `data-auth-poll-interval` | `2500` |
| `GUARD_BYPASS_LOCALHOST` | `data-bypass-localhost` | `true` |
| `GUARD_DEBUG` | `data-debug` | `false` |
| `GUARD_CALLBACK_TITLE` | *(callback page `<title>`)* | `Access Authorized — Pangolin` |
| `GUARD_CALLBACK_HEADING` | *(callback page heading)* | `Access Confirmed` |
| `GUARD_CALLBACK_MESSAGE` | *(callback page body)* | `Your Pangolin session has been verified. Redirecting back to the application...` |
| `GUARD_CALLBACK_BADGE` | *(callback page badge)* | `Session Active` |

## Script Attributes (`data-*`)

All client options can be set via `data-*` attributes on the `<script>` tag (also compatible with Next.js `<Script strategy="beforeInteractive" />`) or via `window.PangolinGuardConfig`.

| Attribute | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `data-app-name` | string | `document.title` | Application title shown on the lock screen. |
| `data-sub-title` | string | `Protected Access // Pangolin SSO` | Top status badge text. |
| `data-description` | string | Standard message | Informational text shown below the title. |
| `data-logo-url` | string | Built-in shield SVG | Optional custom logo image URL. |
| `data-login-label` | string | `Sign in with Pangolin` | Primary button label. |
| `data-reopen-label` | string | `Reopen sign-in tab` | Primary button label after opening the auth tab. |
| `data-retry-label` | string | `Verify session` | Secondary button label. |
| `data-checking-label` | string | `Checking session...` | Secondary button label while checking. |
| `data-footer-text` | string | `Protected by Pangolin SSO` | Footer caption text. |
| `data-health-url` | string | `/api/health` | Protected JSON endpoint polled to verify session state. |
| `data-auth-url` | string | `/auth-callback.html` | Protected URL opened in a new tab to trigger Pangolin login. |
| `data-storage-key` | string | `pangolin_auth_event` | `localStorage` key used for cross-tab auth notifications. |
| `data-broadcast-channel` | string | `pangolin_auth` | `BroadcastChannel` name used for cross-tab sync. |
| `data-poll-interval` | number | `15000` | Periodic health check interval in ms (min `500`). |
| `data-auth-poll-interval` | number | `2500` | Fast poll interval in ms while the login tab is open (min `500`). |
| `data-bypass-localhost` | boolean | `true` | Automatically disable the guard on `localhost` / `127.0.0.1` / `::1`. |
| `data-auto-init` | boolean | `true` | Set to `false` to initialize `new window.PangolinGuard(...)` manually. |
| `data-debug` | boolean | `false` | Enable `[PangolinGuard]` diagnostic console logging. |

## JavaScript API & Events

The active instance is exposed on `window.PangolinGuardInstance`:

```js
// Trigger an immediate session check
window.PangolinGuardInstance.checkAuth();

// Manually show or hide the overlay
window.PangolinGuardInstance.show();
window.PangolinGuardInstance.hide();

// Listen for session state transitions
window.addEventListener('pangolin:unauthorized', () => { /* locked */ });
window.addEventListener('pangolin:authorized', () => { /* unlocked */ });

// Request a re-check from anywhere in your app
window.dispatchEvent(new CustomEvent('pangolin:check_auth'));
```

## Local Development

```bash
bun install
bun run typecheck
bun run build
bun run serve
```

Then open `http://localhost:3333/ui`.

## License

[MIT](LICENSE)
