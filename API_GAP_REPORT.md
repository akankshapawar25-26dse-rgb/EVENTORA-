# Eventora API gap report

## Executive findings

- Frontend analyzed: 11 routable page states (home, events, event detail, login, registration, saved events, profile, customer, organizer, admin, not-found); the customer explore tab shares `/events` and dashboard components.
- SQL analyzed: 11 base tables plus the `booking_details` view.
- Frontend feature groups requiring API behavior: 20 (bootstrap/session, discovery/home, filters, event detail/tickets, coupon, booking, saved events, login, registration, logout, reset request, profile, customer dashboard/history, organizer event management, organizer booking/check-in, admin users, admin events, admin categories, admin bookings, admin reports/activity, newsletter; overlapping subfeatures are grouped where they share operations).
- Existing endpoint paths in frontend configuration: 17 path definitions (including parameterized detail paths; actual service wrappers use 15 distinct resource/action patterns). These are configured client definitions only, not confirmed live endpoints.
- Required endpoint inventory: 47 method/URL operations in `API_ENDPOINTS.md`, covering ordinary and custom operations. Count is a specification count, not an implementation count.
- Backend endpoints confirmed implemented: none can be verified from this frontend repository.

## Existing frontend configuration

`src/config/api.js` declares `/auth/login/`, `/auth/register/`, `/auth/me/`, `/auth/logout/`, `/auth/password-reset/`, `/users/`, `/users/{id}/`, `/profile/`, `/events/`, `/events/{id}/`, `/categories/`, `/categories/{id}/`, `/bookings/`, `/bookings/{id}/`, `/saved-events/`, `/saved-events/{id}/`, `/coupons/validate/`, `/activity-logs/`, and `/newsletter/` (19 path declarations, counting parameterized builders separately). The integration layer actually calls a subset through GET/POST/PATCH/DELETE. `VITE_ENABLE_SEED_DATA` defaults to enabled, so localStorage seed data can mask missing live API behavior.

The routes are unversioned, while the required specification uses `/api/v1/`. Align the API base URL or prefix paths consistently. Do not count route declarations as working endpoints.

## Missing or incomplete requirements

### API surface gaps

- No refresh-token endpoint is configured; password reset has a request route but no confirmation route.
- No ticket-type endpoints exist despite ticket type data being displayed and the organizer event form supporting ticket choices. Full ticket-type management should be defined.
- No full `PUT` operation is used for events; category detail/update/delete is absent; generic CRUD coverage is incomplete.
- No dedicated event publish action or event facets/city lookup exists. Filters currently run entirely in memory over the loaded event list.
- No explicit dashboard aggregate routes exist. Dashboard totals and revenue are computed from loaded records, which will become inaccurate/expensive at scale and can fail under pagination.
- No dedicated booking cancel or check-in route exists; one generic booking PATCH is used for status and `checked_in`. This needs explicit state-transition and actor rules.
- Booking detail is not wrapped by the service, although the booking pass/detail UI accesses expanded fields.
- No organizer detail or admin verification endpoint exists. Organizer verification is in schema but not exposed by UI, so it should remain internal unless a future admin flow is added.

### Schema and payload mismatches

- Signup frontend builds a `user_id` and `created_at`, which must be server-generated; it also sends `city: 'Mumbai'` even though city is optional. Organizer signup synthesizes `organization_name` from the full name, a frontend policy rather than collected organization input.
- Registration sends a plaintext `password` (correct for transport over TLS) while the database stores `password_hash`; backend must hash and never return the stored hash.
- UI says “terms accepted,” but no SQL column stores this acknowledgement.
- Booking creation must not trust client `unit_price`, `discount_amount`, `final_amount`, `status`, `booking_reference`, `user_id`, `checked_in`, or `booked_at`. The backend should derive those values and atomically reserve ticket inventory/use coupons.
- Event deletion may conflict with existing bookings because booking-to-ticket and ticket-to-event FKs do not cascade. Return a documented conflict or define an archival policy; do not assume deletion cascade.
- UI uses `suspended` in an event filter although SQL event status allows only `draft,published,cancelled`.
- Coupon validation requires ticket type and quantity to calculate discount accurately; current frontend wrapper sends only code and event ID.
- Search UI includes category names and short description in addition to title, venue and city. Server search must cover equivalent fields or frontend results will differ.
- Date filter “this month” is hard-coded to December 2026 in `EventsPage`, and “later” to 2027-01-01. These are frontend date behavior issues; API should accept explicit date bounds, while the UI should later calculate them relative to current date.
- Event list `popularity_score` and ticket minimum-price sorting require ordering across the complete result set, not only the current page.
- `booking_details` is a SQL view, not a base table; it supplies labels expected by the UI and should be reflected in booking response serialization.

### Missing CRUD coverage (of user-facing mutable resources)

CRUD percentage is not a single meaningful number because some tables are intentionally private/append-only and the UI exposes only limited operations. At the **resource-operation** level: events have list/create/detail/patch/delete but lack PUT and explicit publish; categories have list/create but lack detail/update/delete; ticket types have display assumptions but no API operations; bookings have list/create/patch but lack dedicated cancellation/check-in/detail contracts; users have list/patch but no admin detail wrapper; saved events intentionally use list/add/remove; newsletter is create-only; activity logs are read-only. Password reset tokens and internal authentication data must not have generic CRUD endpoints. Full endpoint-by-endpoint coverage is enumerated in `API_ENDPOINTS.md` rather than assigning a misleading percent.

## Relationship gaps

- Event payloads must include organizer and category display data and ticket types or supply the nested ticket-type route.
- Booking summary responses must join ticket type and event fields in the supplied `booking_details` view shape.
- Saved-event listing should return event summaries, not only IDs, to avoid a separate client-side join over an incomplete event page.
- Organizer booking queries must scope through booking → ticket type → event → organizer and must not expose another organizer's attendees.
- Category deletion and ticket/event deletion require conflict behavior when foreign keys are referenced.
- No payment transaction entity exists; `payment_method` is just a booking string. Payment processing, refunds, and payment status cannot be specified as persisted operations from this schema.

## Authentication and security gaps

- Route versioning is absent from current constants.
- Confirm whether the server will use bearer JWT or cookie sessions; current client supports an in-memory access token, but integration details are not evidenced here.
- Add refresh and reset confirmation routes. Login, registration and reset endpoints need throttling; reset responses should not reveal whether an email exists.
- Enforce role and object permissions server-side for drafts, organizer events, attendee lists, check-in, category writes and user activation.
- Keep `password_hash`, `password_reset_tokens.token_hash`, coupon usage counters, booking totals and inventory controls out of writable/public representations.

## Recommended corrections before backend build

1. Adopt `/api/v1/` and document one consistent paginated list response.
2. Define event filters/orderings and include ticket price in event list summaries or support database-backed minimum-price filtering.
3. Add ticket-type CRUD and explicit publish, booking cancel, and check-in contracts.
4. Complete password reset with a confirmation operation and establish the chosen token/session renewal flow.
5. Define response serializers matching existing UI fields, especially `booking_details` labels and nested event/category/organizer data.
6. Document server-owned fields and transaction rules for booking, coupon usage, ticket availability and lifecycle status.
7. Resolve UI/schema differences: unsupported `suspended` status, hard-coded date presets, synthetic organizer name, and unpersisted terms acceptance.
8. Decide the deletion/archive policy for events, ticket types, categories and bookings in light of FK constraints.

## DRF compatibility and remaining issues

The proposed paths, HTTP verbs, pagination envelope, status codes, query parameters, and object-level permissions are compatible with Django REST Framework conventions. DRF-compatible does not mean every operation should expose raw model CRUD: sensitive counters and state transitions need constrained actions.

Remaining design decisions: authentication mechanism and token lifetime; booking/payment/refund workflow (no payment schema); booking cancellation/refund policy; event archive/deletion behavior; whether admin manages coupons and organizer verification; exact event minimum-price strategy; and whether terms acceptance requires a schema change. No source API server exists here to verify request/response compatibility or live endpoint status.
