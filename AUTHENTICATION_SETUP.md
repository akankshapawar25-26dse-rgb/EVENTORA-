# Authentication setup

## Runtime

The backend is a first Django service in `backend/`. Use Python 3.13 and the pinned compatibility range in `backend/requirements.txt`; install with `python -m venv .venv`, activate it, then `pip install -r requirements.txt`. Simple JWT 5.5.1's PyPI classifiers include Django 5.2 and Python through 3.13; its stable docs list Django through 5.1, so dependency checks remain required. This does not claim support for the host's Python 3.15/Django 6.1 pair. [Simple JWT on PyPI](https://pypi.org/project/djangorestframework-simplejwt/)

## Google Cloud Console

1. Create or select a Google Cloud project and configure the OAuth consent screen with the requested app name, support email and scopes `openid`, `email`, and `profile`.
2. Create an OAuth client ID with application type **Web application**.
3. Add the frontend origin (local `http://localhost:5179` for this Vite project; production HTTPS origin) to authorized JavaScript origins. This GIS credential flow uses a popup and ID token POST, so it does not need a redirect URI.
4. Put the web client ID in `GOOGLE_CLIENT_ID` in `backend/.env` and the same public client ID in `VITE_GOOGLE_CLIENT_ID` in the frontend `.env.local`. The client ID is public configuration; never put the client secret in Vite or use it for this ID-token flow.
5. Add production origins to `CORS_ALLOWED_ORIGINS` and `CSRF_TRUSTED_ORIGINS`. Use HTTPS and `COOKIE_SECURE=True` in production. Set `REFRESH_COOKIE_SAMESITE=None` only when the frontend and API are cross-site; keep CSRF protection enabled and send `X-CSRFToken`.

Google Identity Services is loaded by the login screen from `https://accounts.google.com/gsi/client`. The browser submits only its returned ID token; the backend verifies signature, issuer, audience, expiry and verified email with Google's `google-auth` library before creating or resolving an account. Google profile fields supplied by browser code are not trusted.

## Environment and startup

Copy `backend/.env.example` to `backend/.env` and set a generated `DJANGO_SECRET_KEY`, `JWT_SIGNING_KEY`, MySQL credentials, allowed hosts, Google client ID, and origins. The backend loads `backend/.env` with `python-dotenv`; `.env` files are ignored by Git. Create the frontend's `.env.local` from root `.env.example` and set the same public Google client ID there.

After the schema additions described in `AUTHENTICATION_SCHEMA_DECISIONS.md` are approved and applied, run `python manage.py migrate --plan`, review the plan, then `python manage.py migrate`. Start locally with `python manage.py runserver 127.0.0.1:8000`. Production must use a WSGI server, HTTPS termination, restricted MySQL network access, and `DJANGO_DEBUG=False`.

Refresh tokens are HttpOnly cookies and are rotated and blacklisted. Access tokens remain only in frontend memory. The frontend obtains a CSRF cookie before refreshing and sends the token in `X-CSRFToken` for cookie-authenticated operations.
