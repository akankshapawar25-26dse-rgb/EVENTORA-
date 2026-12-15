# Eventora SQL schema to API mapping

Source: `C:\Users\pawar\Downloads\eventora_db.sql` (MySQL 8). Eleven base tables and one view are present. The `booking_details` view is a read projection, not a twelfth base table. Demo inserts are not additional schema. All endpoint paths below are proposed and versioned with `/api/v1`.

## Table inventory and relationship mapping

| Table | Primary/unique keys and columns | Relationships / constraints | Frontend use and API mapping |
|---|---|---|---|
| `users` | PK `user_id`; `full_name,email,password_hash,phone,role,city,is_active,created_at`; email unique; role enum customer/organizer/admin | Parent of organizers (1:0..1), bookings (1:N), saved_events (1:N), reset tokens (1:N), activity logs (1:N optional) | Login/register/current session/profile: `POST /auth/login/`, `POST /auth/register/`, `GET /auth/me/`, `GET/PATCH /profile/`. Admin: `GET /users/`, `GET/PATCH /users/{id}/`. Exclude hash in every response. |
| `organizers` | PK `organizer_id`; `user_id,organization_name,bio,email,verified`; `user_id` unique | FK to users, cascade delete. A user has at most one organizer row. Organizer has many events. | Organizer registration/profile; organizer display in event detail; `GET/PATCH /profile/` plus admin verification capability if needed. No standalone organizer list UI. |
| `categories` | PK `category_id`; `name,slug,icon,description`; name and slug unique; icon default | Referenced by events (1:N); no delete cascade | Browse/filter and admin category create: `GET/POST /categories/`; detail/update/delete proposed for CRUD completeness with `409` if referenced. |
| `events` | PK `event_id`; organizer/category IDs, content/location/date fields, status, featured/trending/popularity, highlights JSON, created_at; check end >= start; indexed status/start and city | FK organizer/category (restrict/no cascade specified); one organizer/category to many events; event has many ticket types; saved events reference event with cascade | Home/discovery/details/organizer/admin: collection/detail CRUD, publish action, facets, filters/search/sort. Public only published. `DELETE` implications for bookings must be defined because no FK cascade from bookings through ticket type. |
| `ticket_types` | PK `ticket_type_id`; event ID, name, price, total/available quantity, description; unique (event_id,name); checks price >= 0 and available <= total | FK event with cascade; event 1:N ticket types; ticket type has many bookings | Event detail ticket selection, organizer event management, booking creation. Nested event ticket-type list and scoped CRUD. Booking references require delete protection. |
| `coupons` | PK `coupon_id`; unique `code`; discount percent, max/used counts, active flag; percent 1..100 | Booking optional FK to coupon (no delete cascade) | Event detail coupon validation only: `POST /coupons/validate/`; no admin coupon UI. Do not expose internal counters. Booking should apply/consume coupon transactionally. |
| `bookings` | PK `booking_id`; unique booking reference; user/ticket/coupon IDs, customer snapshot, quantity, monetary totals, status enum, payment method, checked-in, booked time; quantity > 0 | FK user and ticket type; optional coupon; all deletes default restrictive. Many bookings per user/ticket/coupon. Ticket type implies event by join. | Customer history/cancel/pass; organizer attendee list/check-in; admin booking list. `GET/POST /bookings/`, detail, cancel, check-in and constrained status operation. Booking state, totals and reference server controlled. |
| `saved_events` | Composite PK `(user_id,event_id)`; saved_at | Both FKs cascade; users/events many-to-many through association table | `GET/POST/DELETE /saved-events/`; enforce uniqueness and user scope. |
| `newsletter_subscribers` | PK `subscriber_id`; unique email; subscribed_at | No FK; standalone subscription | Footer form `POST /newsletter/`. No admin UI, so no public read endpoint. |
| `password_reset_tokens` | PK token_hash; user_id, expires_at, nullable used_at | FK user cascade; one user can have many reset tokens | Auth reset request/confirm. Internal-only storage; never expose CRUD, hashes, or raw token values. |
| `activity_logs` | PK log_id; nullable user_id; actor, action, created_at | FK user with `ON DELETE SET NULL`; one user may have many logs | Admin activity list `GET /activity-logs/`; write internally as side effects, no create/update/delete endpoint. |

## View mapping

`booking_details` joins each booking to ticket type and event and projects booking columns plus `ticket_type_name`, `event_id`, `event_title`, `event_date` (event start), and concatenated venue/city. It directly matches fields read by customer, organizer, and admin tables. Treat it as a read-only response/query projection behind `GET /bookings/` and `GET /bookings/{id}/`; do not expose independent create/update/delete operations. The UI also expects a human-readable venue string.

## Cardinality summary

- `users` 1 — 0..1 `organizers` due to unique non-null organizer user FK.
- `organizers` 1 — N `events`; `categories` 1 — N `events`.
- `events` 1 — N `ticket_types`; `ticket_types` 1 — N `bookings`.
- `users` 1 — N `bookings`; `coupons` 1 — 0..N `bookings`.
- `users` N — M `events` through `saved_events` (composite key prevents duplicate save).
- `users` 1 — N `password_reset_tokens`; `users` 0..1 — N `activity_logs` (nullable log actor relationship).
- `newsletter_subscribers` has no declared relationships.

## Schema-to-endpoint coverage notes

Tables with frontend writes: users, organizers (through registration/profile), events, ticket_types (event UI assumes ticket selection and creation/edit form), bookings, saved_events, categories (admin create), newsletter_subscribers. Tables read by UI: users, organizers, categories, events, ticket_types, bookings/booking_details, saved_events, activity_logs. Coupons are only validated at checkout. Password reset tokens and newsletter rows are not read in UI. There is no payment transaction, refund, QR token, audit log detail, or terms acceptance table: related UI claims must be delivered through derived responses or explicitly deferred, not represented as persisted schema fields.
