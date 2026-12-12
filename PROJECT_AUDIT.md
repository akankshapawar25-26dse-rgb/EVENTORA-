# EVENTORA project readiness audit

## Scope and architecture

EVENTORA remains a React single-page application built with Vite 6.4.6, Bootstrap 5, Three.js, and a hash-based router. No framework or visual redesign was introduced. `VITE_ENABLE_SEED_DATA` controls demo data at build time; backend mode uses the API base URL configured through `VITE_API_BASE_URL`.

## Final verification results

### Verified

- `npm run build` passes with Vite 6.4.6 after the final source changes.
- Builds pass with `VITE_ENABLE_SEED_DATA=true` and `VITE_ENABLE_SEED_DATA=false`; the default seed-enabled build was restored afterward.
- `npm test` passes: 3 tests, 0 failures.
- The Vite development server responds with HTTP 200 and serves the app entry document at `http://127.0.0.1:5180/`.
- API configuration uses the existing `VITE_API_BASE_URL` setting. `.env.example` gives `http://localhost:8000/api/v1` as a local example; Vite does not load `.env.example` directly, and no `.env.local` is present. `src/config/api.js` trims trailing slashes, and the existing endpoint map appends resource paths. No API routes were added or changed.
- The local instances on port 5181 and 5182 used explicit test-only process environment values: 5181 had seed data disabled and an empty API base URL; 5182 had seed data disabled and `http://127.0.0.1:59999/api/v1`, an intentionally unused local port for connection-failure checks. These are not the project's configured Django URL.
- API errors now use user-facing messages for an unconfigured service, connection failures, timeouts, sign-in 401 responses, expired sessions, permission errors, and Django-style field validation responses. A failed login does not trigger the expired-session handler. HTML error pages are not surfaced as raw markup.
- Source inspection confirms the router handles home, login, registration, events, event details, saved events, profile, customer dashboard, organizer dashboard, admin dashboard, and unknown-route/event 404 paths. Protected routes enforce authentication/role checks.
- Source inspection confirms login/register validation and submit paths, API error normalization and retry UI, responsive breakpoints, and reduced-motion CSS. The feature inventory in `README.md` remains represented in the source.
- The four footer social controls are Instagram, LinkedIn, X, and YouTube. Each currently has `href="#contact"` and cancels its click; no profile URL is present in the source. No destination was guessed or added.
- Footer navigation controls were changed from click-only spans to buttons with their existing handlers and styling.
- No deployment or GitHub connection was made. TLS validation was not bypassed.

### Not performed / needs another environment

- No Playwright, Puppeteer, Selenium, or other browser automation dependency is installed in the project. Google Chrome is installed, but headless Chrome exits before rendering with a fatal GPU-process error. Attempts with GPU/software-rendering disable flags had the same result. Therefore **no browser UI tests completed**.
- Route and navigation interactions, actual login/registration submissions and validation display, 404 button behavior, and visible seed ON/OFF differences were not browser-tested. The two seed modes were compile/build-verified only.
- Mobile and desktop responsiveness was inspected in CSS only; rendered viewport sizing, overflow, and touch behavior were not checked.
- API error message handling was reviewed in source, but UI rendering and runtime network/timeout/HTTP cases were not exercised in a browser. No Django service or test credentials were supplied, so real authentication, Django validation payloads, CORS, and endpoint compatibility remain unverified.
- A visual/behavioral comparison against the original website could not be completed in a browser. The documented feature inventory remains present in source.
- The four social profile URLs remain unknown/unconfigured. Set their destinations only when the intended official URLs are provided.

## Build and dependency status

- `npm run build`: passed after the final change.
- `npm test`: 3 passed, 0 failed.
- Both seed-data build configurations compile. Actual seeded and backend user flows remain unverified in a browser.
- `npm audit` was previously attempted but registry TLS certificate validation failed. TLS checks were not bypassed; dependency vulnerability status remains unverified.

## Deployment blockers and assumptions

1. No running Django API service or API test credentials were supplied. Copy `.env.example` to `.env.local` and set `VITE_API_BASE_URL` to the actual Django API base before starting Vite in backend mode; the example value is not an active connection. Backend mode requires routes and response shapes matching the existing contract in `src/config/api.js`, `src/services/eventoraApi.js`, and `deployment.md`.
2. Confirm authentication response fields, user IDs/roles, booking and ticket schemas, coupon responses, CORS, and authorization against a non-production backend.
3. The existing booking/payment UI is not a production payment integration. The server must calculate prices and discounts and integrate a trusted payment provider.
4. Vite embeds `VITE_` values in the browser bundle. Never put server secrets in them.
5. The social profile URLs are not configured.

## Operational recommendations

- Use Node.js 20 or newer.
- Keep seed mode enabled only for demos; use `VITE_ENABLE_SEED_DATA=false` and configure the API URL for a backend build.
- Use HTTPS, secure cookie settings, exact-origin credentialed CORS, backend authorization and validation, logging, backups, and payment-provider controls.
- Complete the outstanding browser walkthrough and authenticated API checks before production use.
