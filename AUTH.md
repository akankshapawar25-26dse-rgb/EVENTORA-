# Google Login Setup Guide

This guide explains how to configure Google Login for this project. It describes the flow that is in the code today: the React login page shows a Google Identity Services (GIS) button, Google returns an ID token to a JavaScript callback, and the frontend sends that token to Django at `POST /api/v1/auth/google/`. Django checks the token with Google's verification library, then returns an Eventora access JWT and sets a refresh JWT in an HttpOnly cookie.

The browser does **not** redirect to a Django OAuth callback. This flow does **not** use an OAuth authorization code or a Google client secret. For that reason, you do not need to enter an Authorized redirect URI for this implementation. The Google Client ID must be set in both the frontend and backend.

## A. Google Cloud Console setup

Google changes the names and layout of console pages from time to time. The current product is called **Google Auth Platform**; some accounts may still show parts of the older **OAuth consent screen** wording. Google's [web client setup guide](https://developers.google.com/identity/gsi/web/guides/get-google-api-clientid) has the current flow.

1. Open [Google Cloud Console](https://console.cloud.google.com/).
2. Sign in with the Google account that will own or administer the Cloud project.
3. In the project picker at the top of the page, select an existing project or choose **New Project**. Give it a clear name, create it, and select it.
4. Open the navigation menu and find **Google Auth Platform**. If the console offers **Get started** or asks you to configure the platform, begin that setup.
5. Open **Branding** (sometimes called the OAuth consent screen). Enter the app name, user support email, developer contact email, and any required home page, privacy policy, and terms links. Use real contact details and URLs you control. Save the page.
6. Open **Audience**. Choose **External** if people with Google accounts outside your organization should sign in. Choose **Internal** only if this is restricted to accounts in your Google Workspace organization. If the app is in **Testing**, add each person who needs to test it under **Test users** and save. Google limits access to those listed test users while an External app remains in testing. See Google's [testing and verification guidance](https://support.google.com/cloud/answer/13461325).
7. Open **Data Access** if shown. Sign-in needs only the basic identity information represented by `openid`, `email`, and `profile`. Do not add extra Google API scopes for this login flow.
8. Open **Clients** in Google Auth Platform. Choose **Create client** (or **Create OAuth client**).
9. Select **Web application** as the application type and give the client a recognizable name, such as `Eventora Web - Development`.
10. Under **Authorized JavaScript origins**, add the exact browser origin(s) that will show the Google button. An origin consists of scheme, hostname, and, when present, port. It has no path, query string, or trailing slash.

    The Vite configuration in this repository uses `http://localhost:5179` by default. Add both `http://localhost` and `http://localhost:5179` for local testing, as Google's setup guidance recommends the localhost origin and its port-specific origin. If you change the Vite port to the example `5173`, add `http://localhost:5173` too (and update the backend CORS/CSRF settings).

    For production, add the actual site origin, for example `https://your-domain.com`. Add `https://www.your-domain.com` as a separate origin only if the app is also served there. Do not add the backend host here unless the frontend itself is served from that host.

11. Leave **Authorized redirect URIs** empty for the current GIS popup/callback flow. This project does not use redirect-mode OAuth or an authorization-code callback. If the implementation is changed later to use a server-side authorization-code redirect, follow Google's guide and register the exact callback URL used by that future flow; do not guess one now.
12. Save/create the client. Copy the **Client ID** shown on the client details page. It usually ends in `.apps.googleusercontent.com`. Treat it as public configuration, but copy it exactly.

For more detail, see Google's [Sign in with Google integration guide](https://developers.google.com/identity/gsi/web/guides/integrate) and [JavaScript API reference](https://developers.google.com/identity/gsi/web/reference/js-reference).

## B. Credentials and configuration values

| Variable | Purpose | Where it comes from | Required? |
|---|---|---|---|
| `GOOGLE_CLIENT_ID` | Tells Django which Google web client audience to accept when verifying the ID token | Google Cloud Console → Google Auth Platform → Clients → your Web application client | **Yes** |
| `VITE_GOOGLE_CLIENT_ID` | Tells the browser GIS button which Google web client to use | Copy the same Client ID as `GOOGLE_CLIENT_ID` | **Yes** |
| `GOOGLE_CLIENT_SECRET` | Used by some server-side OAuth authorization-code exchanges | Google may show/generate it on a Web client, but this app's ID-token callback flow does not use it | **No. Do not add it for this flow.** Never put it in a `VITE_` variable. |
| `DJANGO_SECRET_KEY` | Protects Django's signing and security features | Generate a new random value securely; do not get it from Google | **Yes** |
| `JWT_SIGNING_KEY` | Signs Eventora access and refresh JWTs, separately from Django's key | Generate a second, different random value | **Required in production**; set it locally too, as shown in the example |
| `DB_NAME` | Selects the MySQL database | Your MySQL provider or database administrator; the supplied SQL creates `Eventora_DB` as an example | **Yes** |
| `DB_USER` | MySQL account Django uses | Your MySQL provider or database administrator | **Yes** |
| `DB_PASSWORD` | Password for that MySQL account | Your MySQL provider or database administrator | **Yes** |
| `DB_HOST` | MySQL server hostname or address | Your MySQL provider; use `127.0.0.1` for a local server | **Yes** |
| `DB_PORT` | MySQL listener port; commonly `3306` | Your MySQL provider; backend default is `3306` | Required when not using the default; set it explicitly for clarity |

Generate a Django key and a separate JWT key by running the following command **twice**, copying each result to its matching variable. Do not use these instructions to reuse one key for both variables:

```sh
python -c "import secrets; print(secrets.token_urlsafe(64))"
```

Keep the generated output private. The Django settings require both production keys to be different, randomly generated values of at least 50 characters.

## C. Origins, callbacks, and local/production URLs

An **Authorized JavaScript origin** is the origin of the page that runs the GIS JavaScript and displays the button. It is a browser security allowlist. For this project it is the **frontend** URL, not Django's API URL.

An **Authorized redirect URI** is a full URL, including a path, where Google sends a browser after a redirect-based OAuth flow. The current implementation uses GIS popup UX and receives the ID token in the frontend JavaScript callback, so there is no redirect URI to register. The frontend then makes its own API request to Django.

The **frontend origin** and **backend API origin** have different jobs:

- Google Authorized JavaScript origins: frontend only, such as `http://localhost:5179`.
- Django `CORS_ALLOWED_ORIGINS` and `CSRF_TRUSTED_ORIGINS`: frontend origin, because the browser makes credentialed API calls from that site.
- Django `VITE_API_BASE_URL`: backend API base URL, such as `http://localhost:8000/api/v1`.
- Google Authorized redirect URIs: none for the current flow.

Example values from the requested setup (change them to the real URLs):

| Environment | Frontend | Backend |
|---|---|---|
| Example development | `http://localhost:5173` | `http://localhost:8000` |
| This repository's default development port | `http://localhost:5179` | `http://localhost:8000` |
| Example production | `https://your-domain.com` | `https://api.your-domain.com` |

If the frontend uses port 5173, configure that exact origin in Google and in both Django origin lists. If you use the repository's default port 5179, use 5179 in all those places instead. Ports are part of an origin. `http` and `https` are different origins. Do not put `/login`, `/api`, a query string, or a trailing slash into the JavaScript origin field.

In production, use HTTPS. If the frontend is `https://your-domain.com` and the API is `https://api.your-domain.com`, the API is a different origin even though it is normally same-site for cookie purposes. Django CORS must allow the exact frontend origin and credentials. Keep the refresh cookie HttpOnly, Secure, and CSRF protected. The backend defaults to `SameSite=Lax`; only set both `REFRESH_COOKIE_SAMESITE=None` and `CSRF_COOKIE_SAMESITE=None` with Secure cookies if your real deployment is cross-site and requires it.

## D. Configure environment files

There are two environment files because Vite builds the public frontend and Django runs on the server:

1. From the project root, copy `.env.example` to `.env.local`. This file is for Vite. Set `VITE_GOOGLE_CLIENT_ID` to the Web Client ID and check `VITE_API_BASE_URL`. Vite variables beginning with `VITE_` are visible to users in the browser bundle. Only the Client ID and API URL belong there; never place passwords, `DJANGO_SECRET_KEY`, `JWT_SIGNING_KEY`, `DB_PASSWORD`, or a client secret in it.
2. Copy `backend/.env.example` to `backend/.env`. Replace the placeholders with your server values, including the same `GOOGLE_CLIENT_ID`, two generated signing keys, and MySQL connection details. Django loads this file with `python-dotenv`.
3. For a local setup with this project's default Vite port, the relevant values look like this (the strings marked `REPLACE_...` are instructions, not working credentials):

   ```dotenv
   # backend/.env — private; do not commit
   DJANGO_SECRET_KEY=REPLACE_WITH_RANDOM_DJANGO_KEY
   JWT_SIGNING_KEY=REPLACE_WITH_DIFFERENT_RANDOM_JWT_KEY
   DJANGO_DEBUG=True
   DJANGO_ALLOWED_HOSTS=localhost,127.0.0.1

   DB_ENGINE=django.db.backends.mysql
   DB_NAME=Eventora_DB
   DB_USER=REPLACE_WITH_MYSQL_USER
   DB_PASSWORD=REPLACE_WITH_MYSQL_PASSWORD
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_CONN_MAX_AGE=60

   GOOGLE_CLIENT_ID=REPLACE_WITH_WEB_CLIENT_ID.apps.googleusercontent.com
   JWT_ACCESS_TOKEN_LIFETIME_MINUTES=15
   JWT_REFRESH_TOKEN_LIFETIME_DAYS=7

   CORS_ALLOWED_ORIGINS=http://localhost:5179
   CSRF_TRUSTED_ORIGINS=http://localhost:5179
   COOKIE_SECURE=False
   SECURE_SSL_REDIRECT=False
   REFRESH_COOKIE_SAMESITE=Lax
   CSRF_COOKIE_SAMESITE=Lax
   FRONTEND_URL=http://localhost:5179
   ```

   ```dotenv
   # Root .env.local — public frontend configuration
   VITE_ENABLE_SEED_DATA=true
   VITE_API_BASE_URL=http://localhost:8000/api/v1
   VITE_GOOGLE_CLIENT_ID=REPLACE_WITH_THE_SAME_WEB_CLIENT_ID.apps.googleusercontent.com
   ```

4. Use plain `NAME=value` lines. Do not type the words `REPLACE_WITH_...` literally. Do not add spaces around values. Do not add quotation marks unless your environment parser requires them. This project's `python-dotenv` supports quoted values, but quotes become a common copy/paste problem; if a password contains `#`, spaces, or quote characters, quote it according to dotenv syntax and confirm Django loads it correctly.
5. Keep the development and production files/values separate. Create a separate Web OAuth client for production if you want independent origin restrictions. Use separate Django/JWT keys and database credentials per environment. Production values must not be copied into a public Vite file.
6. `.env`, `.env.local`, and `backend/.env` are ignored by this repository's `.gitignore`. Keep that protection enabled. The tracked `.env.example` and `backend/.env.example` should contain placeholders only. Before pushing, use `git status` to confirm no private environment file is staged.
7. Restart Django after changing `backend/.env`. Restart the Vite development server after changing `.env.local`; Vite variables are read at startup and are embedded when it builds the frontend. Rebuild/redeploy the frontend after changing production `VITE_` values.

### Development and production variable differences

- Local development uses `DJANGO_DEBUG=True`, `COOKIE_SECURE=False`, local allowed hosts, and local CORS/CSRF origins. Never copy these settings unchanged to production.
- Production uses `DJANGO_DEBUG=False`, real HTTPS hostnames, `COOKIE_SECURE=True`, `SECURE_SSL_REDIRECT=True`, strong separate signing keys, exact CORS/CSRF origins, and private production MySQL credentials. The checked-in backend environment example is for local HTTP and explicitly sets `SECURE_SSL_REDIRECT=False`; change that value for production. Enable HSTS only after confirming the whole domain is HTTPS and reviewing Django's HSTS guidance. Terminate HTTPS correctly at the production proxy.
- For production frontend builds, set `VITE_ENABLE_SEED_DATA=false` so demo login and seed records are not presented as live data. The backend in this repository currently implements authentication and health endpoints; event, booking, dashboard, profile, newsletter, and password-reset endpoints are still outstanding.
- The SQL dump's database name is `Eventora_DB`; use that only if the database provider has actually created/imported that database. Use provider-supplied values for the username, password, host, and port.

## E. Google Login activation checklist

- [ ] Google Cloud project created and selected.
- [ ] Google Auth Platform configured.
- [ ] OAuth Branding/consent screen configured.
- [ ] Audience selected; authorized test users added if the app is in External testing mode.
- [ ] Web OAuth Client ID generated.
- [ ] Authorized JavaScript origins configured for the exact frontend origin(s).
- [ ] Redirect URIs configured if required by a future redirect-based flow (not required by the current GIS popup flow).
- [ ] `GOOGLE_CLIENT_ID` added to `backend/.env`.
- [ ] The same ID added to `VITE_GOOGLE_CLIENT_ID` in root `.env.local`.
- [ ] `GOOGLE_CLIENT_SECRET` added if required (it is not used by the current flow).
- [ ] MySQL credentials configured in `backend/.env`.
- [ ] Django-to-MySQL connectivity verified, for example with `python manage.py check --database default` from `backend/` and `GET /api/health/database/`.
- [ ] Required schema additions reviewed and migrations applied in the intended database.
- [ ] Google Login tested on localhost using the configured frontend origin.
- [ ] Google Login tested on the production domain after HTTPS and Google origins are configured.
- [ ] Application JWT authentication verified: access token is accepted as `Authorization: Bearer ...`, refresh rotation works, and logout invalidates the refresh token.

## F. Troubleshooting

### Error 400: `redirect_uri_mismatch`

The current GIS popup flow does not use an OAuth redirect URI. First confirm that you created a **Web application** client and are not following instructions for an authorization-code or redirect flow. If another part of a future implementation does redirect, register the exact callback URL it uses, including scheme, hostname, port, and path. A small difference such as `http` vs `https`, a different port, or a missing path causes a mismatch. Google documents configuration errors in its [OAuth error guide](https://developers.google.com/identity/oauth2/web/guides/error).

### Error 403: `access_denied`

The user may have cancelled/denied the Google sign-in prompt, or the app's Audience/testing settings may not allow that Google account. Check whether the app is in External testing mode and add that account to **Audience → Test users**. Confirm the selected audience is correct for the intended users.

### `origin_mismatch` or Google says the origin is not allowed

Add the exact frontend origin to the same Web client shown in both environment files. Include the scheme and port (`http://localhost:5179` for this repo's default), but do not include a path or trailing slash. Add 5173 only if Vite is actually running on 5173. Django API origins belong in CORS/CSRF settings too, but changing CORS does not fix Google's origin allowlist.

### Invalid Google Client ID

Check that `GOOGLE_CLIENT_ID` and `VITE_GOOGLE_CLIENT_ID` contain the same complete Web client ID. Make sure it belongs to this Google Cloud project and is a Web application client, not an Android/iOS client. Remove quotes and extra spaces. The backend returns a configuration error if `GOOGLE_CLIENT_ID` is empty. Restart Django and Vite after updating the variables.

### OAuth consent screen is missing or the app is in testing mode

Finish the Branding and Audience setup in Google Auth Platform, save it, and make sure the correct Cloud project is selected. In External testing mode, only listed test users can sign in. Add the test account and save, then retry. Publishing or Google verification may be needed for broader use depending on the app's audience and requested scopes; this app asks only for basic identity information.

### Invalid or expired Google ID token

Check that the browser button's Client ID matches the backend audience, the server clock is accurate, and the login request reaches `POST /api/v1/auth/google/`. The frontend must send Google's `credential` value as `id_token`; do not send an email address as proof of login. The token expires, so retry Google Login to obtain a fresh one. If the same email already has an Eventora account without a linked Google identity, the API intentionally returns `409 account_link_required` instead of silently linking accounts.

### CORS error in the browser

Set `CORS_ALLOWED_ORIGINS` and `CSRF_TRUSTED_ORIGINS` to the exact frontend origin (including its port in development), with no wildcard. Keep `CORS_ALLOW_CREDENTIALS=True` on the server. Check that `VITE_API_BASE_URL` points to the backend API, the Django service is running, and the browser sends credentials for refresh-cookie calls. A CORS issue is separate from Google's Authorized JavaScript origins.

### Django database connection error

Check `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_HOST`, and `DB_PORT`; verify MySQL is running and reachable from the Django host; confirm that the database exists and the user has the required grants. Install the backend requirements (including `mysqlclient`). Run `python manage.py check --database default` from `backend/`. The database health endpoint returns only available/unavailable, not credentials or SQL details. Review the backend log locally for the underlying connection issue without sharing secrets.

### JWT authentication failure

Use the Eventora access JWT returned by the backend, not Google's ID token, in `Authorization: Bearer <access>`. Access tokens are held in frontend memory and expire; the client refreshes them using the HttpOnly `eventora_refresh` cookie and CSRF token. Confirm the browser accepts cookies, frontend/API CORS and CSRF origins match, system clocks are accurate, and `JWT_SIGNING_KEY` is stable across backend instances. Logout blacklists the refresh token; sign in again after logout. Do not copy the refresh token into localStorage or a support message.

## Credentials I Need to Configure Manually

Use the values issued by your own Google and MySQL providers. Do not send these values in chat or commit them to Git.

| Variable | Put it in | Where to obtain it | Mandatory? |
|---|---|---|---|
| `GOOGLE_CLIENT_ID` | `backend/.env` | Google Cloud Console → Google Auth Platform → Clients → Web application | **Yes** |
| `VITE_GOOGLE_CLIENT_ID` | Root `.env.local` | Copy the same Web Client ID; this value is public to the browser | **Yes** |
| `GOOGLE_CLIENT_SECRET` | Nowhere for this implementation | Google may display one for other OAuth flows; this code does not use it | **No** |
| `DJANGO_SECRET_KEY` | `backend/.env` | Generate randomly using the command above | **Yes** |
| `JWT_SIGNING_KEY` | `backend/.env` | Generate a different random key using the command above | **Yes in production**; use it locally too |
| `DB_NAME` | `backend/.env` | Your MySQL provider; example schema name is `Eventora_DB` | **Yes** |
| `DB_USER` | `backend/.env` | Your MySQL provider/administrator | **Yes** |
| `DB_PASSWORD` | `backend/.env` | Your MySQL provider/administrator | **Yes** |
| `DB_HOST` | `backend/.env` | Your MySQL provider/administrator | **Yes** |
| `DB_PORT` | `backend/.env` | Your MySQL provider; normally `3306` | Default is `3306`; required if the server uses a different port |
| `VITE_API_BASE_URL` | Root `.env.local` | Your backend URL; local example `http://localhost:8000/api/v1` | **Yes** for API-backed sign-in |

The project also needs correctly configured origins and allowed hosts; those are URL/configuration values, not secret credentials. The existing backend example has local placeholders for them. In production, replace every local origin with the actual HTTPS domain.
