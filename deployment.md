# EVENTORA run and deployment guide

## 1. Project overview

EVENTORA is a Vite single-page application built with React 19, Bootstrap 5, Bootstrap Icons, and Three.js. The current app uses a hash-based client router, so application pages look like `https://your-domain/#/events`.

## 2. Prerequisites

- Node.js 20 or newer (use an LTS release such as Node 22 or 24).
- npm (bundled with Node.js).
- A backend API only when running with seed data disabled.

Check the installed tools with `node --version` and `npm --version`.

## 3. Install dependencies

From the project root, run `npm install`. This uses the checked-in `package-lock.json` to resolve the project dependencies.

## 4. Configure local environment

Copy `.env.example` to `.env.local`. Demo mode works without changes. Vite reads `VITE_` variables at startup; restart the dev server after editing them.

## 5. Demo mode

Set `VITE_ENABLE_SEED_DATA=true` (the default). Demo events, categories, and demo account flows are held in the browser and optionally persisted to local storage. No backend is required in this mode.

## 6. Backend mode

Set `VITE_ENABLE_SEED_DATA=false` and provide `VITE_API_BASE_URL`, including the API prefix, for example `https://api.example.com/api/v1`. Backend mode does not silently populate event, booking, or account lists with demo records.

## 7. API expectations

The client currently expects the resource routes defined in `src/config/api.js`: login, registration, current-user session, users, profile, events, categories, bookings, saved events, coupons, activity logs, newsletter, and logout. Collection responses may be arrays or `{ results: [...] }` / `{ data: [...] }`; individual responses can wrap a record in `{ user: ... }`, `{ event: ... }`, or similar. Align the backend routes and response shapes with this contract or adapt that config/service layer.

## 8. Authentication and CORS

Requests include credentials and can use a bearer token held in memory for the current page session. Prefer secure, HttpOnly, SameSite cookies where the backend supports them. Configure backend CORS to allow the exact deployed frontend origin and credentialed requests; do not combine credentialed requests with a wildcard origin.

## 9. Keep secrets out of Vite variables

Every `VITE_` variable is embedded in client-side output and is visible to site visitors. Put only public values such as the API base URL there. Keep database passwords, signing keys, payment secrets, and private API keys on the server.

## 10. Start the development server

Run `npm run dev`, then open `http://localhost:5179`. Vite is configured to use that port and open a browser. Stop it with Ctrl+C in the terminal.

## 11. Run the unit checks

Run `npm test`. The Node built-in test runner checks the pure formatter helpers without adding a test dependency.

## 12. Create a production build

Run `npm run build`. Vite writes the optimized site to `dist/`.

## 13. Preview the production build

Run `npm run preview` and open the local URL printed by Vite. This checks the built assets through Vite's preview server; it does not replace a deployed backend integration check.

## 14. Vercel project setup

Import the project directory or its Git repository into Vercel. Select Vite if automatic detection does not select it. Use the project root as the root directory.

## 15. Vercel build settings

- Install command: `npm install` (or Vercel's lockfile-based default).
- Build command: `npm run build`.
- Output directory: `dist`.
- Framework preset: Vite.

## 16. Hash-based routes on Vercel

This app places client routes after `#`, so the web server receives `/` for pages such as `/#/customer-dashboard`. A fallback rewrite for nested pathname routes is not needed unless the router is changed away from hashes.

## 17. Vercel environment variables

In Project Settings → Environment Variables, add `VITE_ENABLE_SEED_DATA` and `VITE_API_BASE_URL` for the required environments. For a real production backend, set seed data to `false`. Redeploy after changing build-time variables.

## 18. Preview and production environments

Use separate backend URLs for preview and production when the API supports it. Ensure preview deployments are permitted by backend CORS only when needed. Avoid pointing a public preview at production data unless that is intentional.

## 19. Browser and deployment verification

Before release, use a browser to check the home page, login/register forms, event list and details, saved events/profile, each role dashboard, 404 controls, navigation links/buttons, and browser back/forward behavior. Check representative mobile and desktop widths, keyboard navigation, and the browser console/network panel. In backend mode, exercise API-backed actions against a test account and test dataset, including network, timeout, 401/403, validation, and server failures.

The current workspace verification is recorded in `PROJECT_AUDIT.md`. Builds passed with seed data enabled and disabled, the default build was restored, and all 3 existing unit tests passed. Browser-level interaction, rendered responsive checks, and backend integration remain outstanding because this environment had no browser automation/browser executable and no backend test service or credentials. The footer social icons also need real profile URLs configured; they currently point to a placeholder anchor.

## 20. Backend unavailable behavior

The app reports connection and request errors in the UI and provides a retry for initial event/category/session loading. A production release using backend mode is not ready for real bookings until the API routes, authentication, CORS, authorization, persistence, and payment flow have been verified end to end.

## 21. Error handling

Unknown hash routes render a 404 view. A React error boundary provides a recovery screen for rendering errors. API requests have a timeout and normalize network, HTTP, authorization, and server errors into user-readable messages.

## 22. Security responsibilities

The frontend is not a security boundary. The backend must validate and authorize every request, calculate prices and discounts itself, protect user data, enforce rate limits where appropriate, and securely integrate any payment provider. Never trust price, role, booking status, or discount values sent from the browser.

## 23. Dependency checks

Review dependency updates and run `npm audit` in an environment that can securely reach the npm registry. Do not disable TLS checks to work around registry certificate errors. A failed network audit is not evidence that dependencies are vulnerability-free.

## 24. Git and Vercel CLI workflow

This workspace currently has no Git repository. To use Git-based deploys, initialize a repository, review the files, commit them, and connect/push to the intended remote. Alternatively install and authenticate the Vercel CLI, then run `vercel` for a preview and `vercel --prod` for production after setting environment variables. These commands publish the site, so review the target project and environment first. No deployment or GitHub connection has been made as part of this audit.

## 25. Rollback and ongoing maintenance

Vercel keeps prior deployments available for rollback. If a release fails, promote a known-good deployment, inspect build/runtime logs, fix the issue, and redeploy. Keep Node and dependencies current, repeat API and responsive checks, and review backend/security changes before each production release.

## Troubleshooting

- **`npm` is not recognized:** install Node.js LTS and reopen the terminal.
- **Port 5179 is busy:** stop the other process using it or change `server.port` in `vite.config.js`.
- **API calls fail:** confirm the backend is running, the base URL is correct, and CORS allows the frontend origin.
- **No demo records appear:** check that `VITE_ENABLE_SEED_DATA=true`, then restart Vite.
- **Deployed site shows missing event data:** check build-time environment variables and API responses in the browser network panel.

## Django authentication deployment

The Django service is in `backend/`. Use Python 3.13 with `backend/requirements.txt`, MySQL 8, a WSGI server, and HTTPS. Provide settings through environment secrets, run `python manage.py check --deploy`, inspect `python manage.py migrate --plan`, and apply reviewed migrations from a controlled release job. Keep `DJANGO_DEBUG=False`, set explicit `DJANGO_ALLOWED_HOSTS`, restrict CORS and CSRF origins to the frontend, set `COOKIE_SECURE=True`, and use distinct strong database and Django secrets. Do not expose MySQL publicly.

Set `VITE_API_BASE_URL=https://api.example.com/api/v1` and `VITE_GOOGLE_CLIENT_ID` at frontend build time. The Google client ID must match the backend's `GOOGLE_CLIENT_ID`. Add only the frontend HTTPS origin to Google's authorized JavaScript origins and backend CORS/CSRF allowlists. The Google client secret is not used by this GIS ID-token flow and must never be embedded in Vite assets.

The refresh cookie is HttpOnly, Secure in production, scoped to `/api/v1/auth/`, and SameSite=Lax by default. If frontend and API are cross-site, configure SameSite=None and retain CSRF checks, trusted origins, and `X-CSRFToken` headers. Verify browser behavior with the actual deployment domains before rollout.

No database, OAuth client, deployment target, or production credentials were supplied. No migrations have been applied and no deployment or live Google authentication is claimed.
