# Database setup

## Supplied database mapping

`accounts.User` maps to the existing `users` table with `managed=False`; email is the login identifier, `password` maps to `password_hash`, and roles use the supplied values. Its unsigned BIGINT key is preserved. No Django migration creates or alters `users`. Google provider identity is kept in the additive `google_identities` table and linked by `user_id`. The original SQL remains the authority for the other Eventora tables.

The schema does not contain a Google subject key or JWT revocation state. The required additive Google identity table is specified in `AUTHENTICATION_SCHEMA_DECISIONS.md`. Simple JWT's `token_blacklist` migrations add outstanding/blacklisted refresh token tables. Those are required to revoke rotated and logged-out refresh tokens.

## MySQL

Install MySQL 8 and `mysqlclient` build prerequisites for the target OS. Create the database with the same charset/collation as the supplied dump, then import `eventora_db.sql` using a least-privilege application account. Configure `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_HOST`, and `DB_PORT` in the backend process environment. `DB_CONN_MAX_AGE` controls persistent connection age; Django's connection health checks are enabled.

The runtime app account needs SELECT/INSERT/UPDATE on the supplied tables and DDL privileges only during a controlled migration window for the additive identity and JWT blacklist tables. Remove DDL privileges afterward. Never log the DSN or include credentials in health responses.

## Migration sequence and safeguards

1. Back up the database and verify the dump has been imported.
2. Confirm approval for additive schema objects; the existing schema is not sufficient for Google identity linking and refresh revocation.
3. Run `python manage.py check --database default` and `python manage.py migrate --plan` against a staging database.
4. Review the plan: `users` must remain unmanaged; only `google_identities` and Simple JWT blacklist tables may be added.
5. Apply migrations in staging, verify key types and FKs, then use the approved production change process.

`GET /api/health/database/` returns only available/unavailable and a 200/503 status. It executes `SELECT 1`; it does not expose host, schema name, driver errors, or credentials. No live database was available in this workspace, so connectivity and migration application are not reported as verified.
