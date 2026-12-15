# Authentication API documentation

Base URL for application APIs: `/api/v1`. All request and response bodies are JSON. Send access tokens as `Authorization: Bearer <access>`; do not send the Google ID token after sign-in. Refresh credentials are HttpOnly cookies and are never returned in JSON.

## `GET /api/v1/auth/csrf/`

Bootstraps the CSRF cookie for refresh/logout. Response `200`: `{"csrfToken":"..."}`. The client sends the cookie value as `X-CSRFToken` on refresh/logout.

## `POST /api/v1/auth/google/`

Public, throttled. Request: `{"id_token":"<Google ID token>"}`. The server verifies Google signature, issuer, audience, expiration, issue time and `email_verified`. It resolves by unique `google_sub`; a new verified email creates a customer. Existing email without an already linked Google subject returns `409` with `{"code":"account_link_required","detail":"..."}` and does not auto-link. Response `200`: `{"access":"<application access JWT>","user":{"user_id":1,"full_name":"...","email":"...","phone":null,"role":"customer","city":null,"is_active":true,"created_at":"..."}}`; refresh JWT is set as HttpOnly cookie. Invalid token is `401`; inactive account is `403`; missing server client ID is `503`.

## `POST /api/v1/auth/login/`

Public, throttled email/password sign-in retained for existing frontend functionality. Request: `{"email":"person@example.com","password":"..."}`. Response `200` matches the Google success shape and sets the HttpOnly refresh cookie. Invalid credentials return `401` without identifying which field failed.

## `POST /api/v1/auth/register/`

Public, throttled registration. Required: `full_name,email,password,role`; optional `phone`; `organization_name` required when `role` is `organizer`. Public registration cannot select the admin role. Response `201` returns the safe user shape and access token, and sets the HttpOnly refresh cookie. Duplicate email returns `409`; invalid fields return `400`.

## `POST /api/v1/auth/token/refresh/`

Public route requiring the HttpOnly refresh cookie and CSRF header. Request body empty. Response `200`: `{"access":"<new access JWT>"}` and a rotated HttpOnly refresh cookie. Invalid/expired/revoked token returns `401` and clears the cookie.

## `POST /api/v1/auth/logout/`

Requires a valid Bearer access JWT, refresh cookie, and CSRF header. Blacklists the refresh token, clears the cookie, and returns `204`. A missing or already invalid refresh cookie is still cleared.

## `GET /api/v1/auth/me/`

Requires Bearer access JWT. Response `200`: `{"user":{...safe user fields...}}`. Password hashes and Google subjects are never serialized. Invalid/expired access returns `401`.

## `POST /api/v1/auth/token/verify/`

Uses Simple JWT's verification serializer. Request `{"token":"<application JWT>"}`; response `200` `{}` when valid, `401` otherwise. This verifies a token but does not authorize access to a resource.

## Health

- `GET /api/health/`: public liveness response `200` `{"status":"ok"}`.
- `GET /api/health/database/`: public readiness probe `200` `{"status":"ok","database":"available"}` or `503` `{"status":"error","database":"unavailable"}`. No connection details are returned.

## Error and security behavior

DRF validation errors use field-keyed JSON and 400. Authenticated-only endpoints return 401 without valid credentials; authorization failures return 403. Auth routes are throttled. Google token details, refresh tokens, SQL errors and secrets are not returned to clients. Refresh and logout rely on CSRF protection because the refresh credential is cookie based.

## Scope limitation

This backend implements authentication, registration, and health routes. Existing frontend domain endpoints (events, bookings, saved events, categories, dashboards, profile updates, newsletter and password reset) are still not implemented in the Django service and require their own follow-up backend scope. The existing password-reset UI has no matching Django route yet.
