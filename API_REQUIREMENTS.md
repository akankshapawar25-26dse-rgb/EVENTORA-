# Eventora API requirements

## Scope and evidence

This specification is based on the React application in `src/` and `C:\Users\pawar\Downloads\eventora_db.sql`. The pasted role and objective text is treated as the user's task instructions; SQL comments and demo rows are reference data, not requests. No backend has been implemented. The frontend contains an API client, but its default configuration enables seed mode (`VITE_ENABLE_SEED_DATA !== 'false'`), so the documented calls are configured integrations, not proof of a live server.

The app has 11 routable page states: home, events, event detail, login, register, saved events, profile, customer dashboard, organizer dashboard, admin dashboard, and not found. `/events` also renders the explore tab inside the customer dashboard. Static about/contact/footer content, local search controls, carousel navigation, password visibility, and validation do not independently require APIs.

## Page, action, schema, endpoint mapping

| Frontend page/component | User action / data need | Schema entities | Required endpoint(s) | Access |
|---|---|---|---|---|
| App bootstrap / shared context | Load published events, categories, and session; refresh after error | events, organizers, categories, ticket_types, users | `GET /api/v1/events/`, `GET /api/v1/categories/`, `GET /api/v1/auth/me/` | Events/categories public; current user authenticated |
| Home, category carousel, event cards | Featured/upcoming event lists, category cards, event navigation | events, categories, ticket_types | `GET /api/v1/events/?status=published&is_featured=true`; event list supports ordering; `GET /api/v1/categories/` | Public |
| Events page, SearchBar, FilterSection | Search title/venue/city/category/description; filter category, city, date, min ticket price; sort by date/popularity/price | events, categories, ticket_types | `GET /api/v1/events/?search=&category=&city=&starts_after=&starts_before=&min_price=&max_price=&ordering=`; `GET /api/v1/events/facets/` (cities and usable filters if not derived from paginated results) | Public; only published events |
| Event detail / ticket chooser | Fetch event, organizer/category, ticket options and availability | events, organizers, categories, ticket_types | `GET /api/v1/events/{event_id}/`; `GET /api/v1/events/{event_id}/ticket-types/` (or nested ticket types in detail) | Public published event; owner/admin may see drafts |
| Event detail / coupon form | Validate coupon against booking context and current availability | coupons, events, ticket_types | `POST /api/v1/coupons/validate/` body `{code,event_id,ticket_type_id,quantity}` | Authenticated customer; response must not expose coupon usage internals |
| Event detail / Confirm Booking | Create booking; return reference, calculated totals, and ticket/event summary | bookings, users, ticket_types, events, coupons; `booking_details` view shape | `POST /api/v1/bookings/` | Authenticated customer; server recalculates price/discount and reserves inventory atomically |
| SavedEventsPage and customer saved tab | List saved events and toggle save/unsave | saved_events, events | `GET /api/v1/saved-events/`; `POST /api/v1/saved-events/` body `{event_id}`; `DELETE /api/v1/saved-events/{event_id}/` | Authenticated owner |
| Login | Sign in, remember-email is browser-local, password reset request | users, password_reset_tokens | `POST /api/v1/auth/login/`; `POST /api/v1/auth/password-reset/` body `{email}` | Public; return token/session and safe user summary |
| Register | Create customer or organizer account | users, organizers | `POST /api/v1/auth/register/` body `{full_name,email,phone,password,role,organization_name?}` | Public; role allowlist and organizer profile creation enforced server-side |
| Shared navbar / logout | Invalidate session | users (auth mechanism) | `POST /api/v1/auth/logout/` | Authenticated |
| ProfilePage, customer/organizer profile tabs | Read/update own profile | users, organizers | `GET /api/v1/profile/`; `PATCH /api/v1/profile/` | Authenticated owner; editable allowlist; never accept password_hash/role/is_active here |
| Customer dashboard, booking history/pass detail | List upcoming/past bookings with event/ticket labels; cancel a booking | bookings, ticket_types, events; `booking_details` | `GET /api/v1/bookings/?scope=mine&ordering=-booked_at`; `GET /api/v1/bookings/{booking_id}/`; `POST /api/v1/bookings/{booking_id}/cancel/` | Authenticated booking owner; cancel policy required |
| Organizer dashboard, event table/form | List own events, create event, edit/publish/cancel/delete; manage ticket types | organizers, users, events, categories, ticket_types | `GET/POST /api/v1/events/`; `GET/PATCH/DELETE /api/v1/events/{event_id}/`; `POST /api/v1/events/{event_id}/publish/`; `GET/POST /api/v1/events/{event_id}/ticket-types/`; `GET/PATCH/DELETE /api/v1/ticket-types/{ticket_type_id}/` | Verified/authorized organizer owner or admin; list scoped to owner unless admin |
| Organizer dashboard, bookings and check-in | View bookings for own events, update status and check-in | bookings, ticket_types, events, organizers | `GET /api/v1/bookings/?scope=managed`; `PATCH /api/v1/bookings/{booking_id}/`; `POST /api/v1/bookings/{booking_id}/check-in/` | Authorized event organizer/admin; status transition rules |
| Admin dashboard, users | List users and activate/deactivate | users | `GET /api/v1/users/`; `GET /api/v1/users/{user_id}/`; `PATCH /api/v1/users/{user_id}/` | Admin only; response excludes password_hash |
| Admin dashboard, events | List all events and delete | events | `GET /api/v1/events/?include_unpublished=true`; `DELETE /api/v1/events/{event_id}/` | Admin only |
| Admin dashboard, categories | List and create categories | categories, events | `GET/POST /api/v1/categories/`; `GET/PATCH/DELETE /api/v1/categories/{category_id}/` for complete management coverage (UI currently creates and reads only) | Public read; admin write |
| Admin dashboard, bookings | List all booking summaries | bookings, `booking_details` | `GET /api/v1/bookings/?scope=all&ordering=-booked_at` | Admin only |
| Admin dashboard, activity | Read activity entries | activity_logs, users | `GET /api/v1/activity-logs/?ordering=-created_at` | Admin only |
| Dashboard KPI/report cards | Aggregate counts, revenue, booking status and activity instead of downloading all rows | users, events, bookings, ticket_types, activity_logs | `GET /api/v1/dashboard/customer/`; `GET /api/v1/dashboard/organizer/`; `GET /api/v1/dashboard/admin/` | Authenticated respective role; organizer scoped to own events |
| Footer newsletter form | Subscribe email | newsletter_subscribers | `POST /api/v1/newsletter/` body `{email}` | Public; idempotent duplicate handling |

## Existing API integration found

`src/config/api.js` declares unversioned paths for login, register, current user, logout, password reset, users, profile, events, categories, bookings, saved events, coupon validation, activity logs, and newsletter. `src/services/eventoraApi.js` configures GET/POST/PATCH/DELETE wrappers for a subset. These are existing frontend definitions only; no server implementation is evidenced.

Not currently present in the configured service: event PUT, category detail/update/delete, ticket-type CRUD, dashboard aggregates, event facets, explicit booking cancellation/check-in actions, booking detail, organizer profile detail, newsletter management, or registration/password-reset confirmation flow. The existing `PATCH` booking method can technically perform status/check-in but obscures distinct business operations and permission rules.

## Cross-cutting response requirements

- Version every route under `/api/v1/` and use JSON. Keep database field names where they are already consumed (`event_id`, `start_datetime`, `booking_reference`) or document a single normalization layer.
- Lists use DRF-compatible pagination: `{count,next,previous,results}`; accept `page` and `page_size` with a bounded maximum. Filtering and ordering operate on the full authorized queryset before pagination.
- Event query filters: `search`, `category` (id or slug; choose one), `city`, `starts_after`, `starts_before`, `min_price`, `max_price`, `is_featured`, `is_trending`, `ordering` (`start_datetime`, `-popularity_score`, `min_price`, `-min_price`). Search should include the fields the UI searches. Date presets are client-computed and should be sent as date bounds.
- Use ISO-8601 datetimes and decimal amounts as JSON strings. Responses use consistent field names and nested/summary relationships sufficient for UI (category name, ticket type name, event title/date/venue in booking list).
- Never return `password_hash`, password-reset token hashes, or raw authorization secrets. Signup accepts a password but stores only a secure hash on the backend.
- Expected common statuses: 200 read/update, 201 create, 204 delete, 400 validation, 401 unauthenticated, 403 forbidden, 404 missing/out of scope, 409 inventory/unique conflict, 429 throttled where applicable.
- API access should be role and object scoped. Public event reads expose only published records; draft events are private to their organizer and admins.

## Schema-backed fields and write rules

Use SQL column constraints as the validation baseline. Server-generated fields include primary keys, timestamps, booking reference, computed totals, inventory counts, coupon usage counts, saved timestamp, password hash and reset token data. Foreign keys are submitted as IDs on write and checked for authorization. The frontend currently sends organizer name, city and active fields at registration even though a selected organization name is the only organizer-specific schema field; clarify/normalize this payload server-side. `terms_accepted` is a UI-only required acknowledgement with no supplied column, so it must not be silently presented as persisted.
