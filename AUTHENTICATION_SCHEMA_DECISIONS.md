# Authentication implementation readiness

## Repository findings

- The checkout is a React 19 + Vite frontend. It contains no Django project, Python dependency manifest, Django settings, DRF views, URL configuration, or backend tests. A Django service would be the first backend added to this repository.
- Existing frontend API paths are configured under `/api/v1/`, but there is no service implementation to connect to.
- The existing login page has email/password and optional local demo login. It does not contain Google Identity Services integration.
- `.env` is already ignored by `.gitignore`, and `.env.example` contains only frontend settings. Keep secrets server-side and add Django configuration to a backend-only environment example.
- The SQL schema has 11 base tables and `booking_details`. `users` has unique email and a `password_hash`, but no Google subject; `password_reset_tokens` is present, but there is no refresh-token revocation storage.

## Minimum schema changes needed

The stable Google account identifier must be stored independently of email. Email can change and must not serve as the provider identity. To avoid altering or duplicating the supplied `users` table, add one linked identity table:

```sql
CREATE TABLE google_identities (
  google_identity_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NOT NULL,
  google_sub VARCHAR(255) NOT NULL UNIQUE,
  email_at_link VARCHAR(191) NOT NULL,
  linked_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);
```

`google_sub` is unique; `user_id` intentionally is not unique so a future account-linking policy can support multiple provider identities without another schema change. For the current Google-only flow the application can enforce one Google identity per user. Do not add Google profile details that the app does not use. A Google login that verifies an email already present in `users` but has no matching `google_sub` must return a safe account-link-required error; it must not silently link or create a second account with the same email.

Refresh-token rotation and logout invalidation also need persistent revocation state. The least custom schema work is to enable Simple JWT's blacklist app and apply its standard blacklist migrations (its outstanding-token and blacklisted-token tables). These are authentication state tables, not duplicate user tables. If adding those tables is not acceptable, a separate server-side refresh-session/revocation store must be approved; stateless refresh tokens cannot satisfy immediate logout invalidation.

The existing `users` table can be mapped to an unmanaged Django custom user model with `db_table = 'users'`, `managed = False`, email as `USERNAME_FIELD`, and Django's password field mapped to `password_hash`. `role` maps to existing customer/organizer/admin values. This needs compatibility checks against the live MySQL schema before use, especially whether existing password hashes are Django-compatible. Google-created records can use an unusable local password. Existing Google accounts must be resolved by `google_sub` through `google_identities`.

## Migration status and database approval

The backend code and migration plan are prepared using the additive schema design above. The migration creates `google_identities`; Simple JWT's own migrations create refresh-token revocation tables. They preserve existing tables and data, but are still database schema changes. No migration was applied to MySQL because no live database credentials or instance were supplied. Review and approve these additive changes before applying them to staging or production; live connectivity cannot be honestly verified in this workspace.

The first Django/DRF service has been added within this repository. It uses environment-only credentials and keeps Google client secrets off the frontend. The Google client ID remains a placeholder until configured; real OAuth operation cannot be claimed until then.

## Dependency compatibility note

The environment reports Python 3.15.2 and Django 6.1.4, but this project has no backend dependency lockfile and no installed Django REST Framework reported from project files. Simple JWT 5.5.1's PyPI classifiers include Django 5.2 and Python 3.13, while its stable documentation still lists Django through 5.1. The backend targets Python 3.13/Django 5.2, but compatibility must be confirmed by installing the dependencies and running checks in that runtime; the current Python 3.15/Django 6.1 host is outside the package's declared tested versions.
