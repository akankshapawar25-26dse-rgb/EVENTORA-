# Eventora API endpoint inventory

All routes below are proposed requirements under `/api/v1/`, not implemented server routes. JSON examples omit server-generated fields when creating records. `Authorization: Bearer <access-token>` is assumed; session-cookie deployments may substitute CSRF-protected sessions. Use `{count,next,previous,results}` pagination for collection GETs.

## Authentication and profile

| Method and URL | Purpose / tables | Request fields | Query | Response and statuses | Access |
|---|---|---|---|---|---|
| POST `/auth/register/` | Register user; `users`, optionally `organizers` | Required `full_name,email,password,role`; optional `phone,organization_name`; role `customer|organizer` only | — | 201 `{user:{user_id,full_name,email,phone,role,city,is_active,created_at},access,refresh}`; 400 invalid/duplicate | Public, throttled |
| POST `/auth/login/` | Login; `users` | Required `email,password` | — | 200 `{user,access,refresh}`; 400/401 | Public, throttled |
| POST `/auth/logout/` | Revoke refresh/session | Optional `{refresh}` | — | 204; 401 | Authenticated |
| POST `/auth/token/refresh/` | Refresh access token (required addition) | `{refresh}` | — | 200 `{access,refresh?}`; 401 | Valid refresh credential |
| GET `/auth/me/` | Restore frontend session; `users` | — | — | 200 safe user summary; 401 | Authenticated |
| POST `/auth/password-reset/` | Request reset; `users`, `password_reset_tokens` | `{email}` | — | 202 generic `{detail}` to prevent account discovery; 400 | Public, throttled |
| POST `/auth/password-reset/confirm/` | Consume reset token (required completion flow); same tables | `{token,new_password}`; token is presented once and only its hash is stored | — | 200 `{detail}`; 400 invalid/expired/used | Public, throttled |
| GET `/profile/` | Own profile; `users`, `organizers` | — | — | 200 safe user and optional organizer profile | Authenticated |
| PATCH `/profile/` | Edit own profile | Allowed `full_name,phone,city`; organizer fields `organization_name,bio,email` if organizer | — | 200 updated safe profile; 400 | Authenticated owner |

## Events, categories, ticket types

| Method and URL | Purpose / tables | Required and optional request fields | Query parameters | Response and statuses | Access |
|---|---|---|---|---|---|
| GET `/events/` | Browse/manage events; events, categories, organizers, ticket_types | — | `search,category,city,starts_after,starts_before,min_price,max_price,is_featured,is_trending,ordering,page,page_size,include_unpublished` | Paginated event summaries including category, organizer display, minimum ticket price; 200 | Public published only; owner/admin expanded scope |
| POST `/events/` | Create event | Required `category_id,title,venue,city,start_datetime,end_datetime`; optional `image_url,short_description,description,highlights,status,is_featured,is_trending,popularity_score`; owner assigned from session | — | 201 event; 400/403 | Organizer/admin; server should restrict privileged flags/status |
| GET `/events/{event_id}/` | Event detail | — | — | 200 event with category, organizer summary and ticket types; 404 | Public published; owner/admin drafts |
| PUT `/events/{event_id}/` | Full event update (required CRUD operation) | All writable event fields required | — | 200 event; 400/403/404 | Owner/admin |
| PATCH `/events/{event_id}/` | Partial event update | Any writable event field | — | 200 event; 400/403/404 | Owner/admin |
| DELETE `/events/{event_id}/` | Remove event | — | — | 204; 403/404/409 for dependent records if deletion policy prevents it | Owner/admin; schema has no event cascade from bookings |
| POST `/events/{event_id}/publish/` | Explicit publish transition | Optional `{}` | — | 200 event; 400/403/404 | Owner/admin |
| GET `/events/facets/` | Provide distinct cities/filter values if needed | — | Optional same event filters | 200 `{cities:[...],categories:[...]}` | Public published only |
| GET `/categories/` | Browse category list; categories | — | `page,page_size,ordering` | Paginated categories `{category_id,name,slug,icon,description}`; 200 | Public |
| POST `/categories/` | Add category | Required `name,slug`; optional `icon,description` | — | 201 category; 400/403 | Admin |
| GET `/categories/{category_id}/` | Category detail | — | — | 200 category; 404 | Public |
| PUT `/categories/{category_id}/` | Full category edit | Required `name,slug,icon`; optional `description` | — | 200; 400/403/404 | Admin |
| PATCH `/categories/{category_id}/` | Partial category edit | Writable category fields | — | 200; 400/403/404 | Admin |
| DELETE `/categories/{category_id}/` | Delete unused category | — | — | 204; 409 if referenced by events | Admin |
| GET `/events/{event_id}/ticket-types/` | Ticket options and availability; ticket_types | — | — | Paginated/list response; ticket type fields except internal mutation controls; 200/404 | Public for published event |
| POST `/events/{event_id}/ticket-types/` | Add ticket option | Required `name,price,total_quantity`; optional `available_quantity,description` (normally initialize equal to total) | — | 201; 400/403 | Event owner/admin |
| GET `/ticket-types/{ticket_type_id}/` | Ticket type detail | — | — | 200; 404 | Public published event; owner/admin |
| PUT `/ticket-types/{ticket_type_id}/` | Replace ticket type | Required writable fields | — | 200; 400/403/404 | Event owner/admin |
| PATCH `/ticket-types/{ticket_type_id}/` | Edit ticket type | Writable fields; availability changes require inventory rules | — | 200; 400/403/404/409 | Event owner/admin |
| DELETE `/ticket-types/{ticket_type_id}/` | Remove ticket type | — | — | 204; 409 if referenced by bookings | Event owner/admin |

## Bookings, coupons, saved events, newsletter

| Method and URL | Purpose / tables | Request fields | Query | Response and statuses | Access |
|---|---|---|---|---|---|
| GET `/bookings/` | Booking history/management; bookings via `booking_details` view joins | — | `scope=mine|managed|all`, `status,event_id,ordering,page,page_size` | Paginated booking summary with `booking_reference,customer_name,quantity,final_amount,status,payment_method,checked_in,booked_at,ticket_type_name,event_id,event_title,event_date,venue`; 200 | Customer own; organizer own events; admin all |
| POST `/bookings/` | Reserve/order tickets | Required `ticket_type_id,quantity,customer_name,customer_email,payment_method`; optional `coupon_code` or `coupon_id` | — | 201 booking summary; 400 validation, 401, 409 sold out/coupon conflict | Authenticated customer; derive user_id and prices/totals server-side |
| GET `/bookings/{booking_id}/` | Booking/pass detail | — | — | 200 booking summary; 403/404 | Owner, managing organizer, admin |
| PATCH `/bookings/{booking_id}/` | Scoped supported field updates only | Avoid general free-form state changes; define exact fields before backend implementation | — | 200; 400/403/409 | Authorized organizer/admin; UI's legacy generic patch is underspecified |
| POST `/bookings/{booking_id}/cancel/` | Customer cancellation | Optional `{reason}` only if reason is later supported; schema has no reason field | — | 200 updated booking; 400 policy failure, 403/404/409 | Owner or admin; refund/payment integration not in schema |
| POST `/bookings/{booking_id}/check-in/` | Mark attendance | `{checked_in:true}` or idempotent empty body | — | 200 updated booking; 400/403/404/409 | Managing organizer/admin |
| POST `/coupons/validate/` | Validate code and estimate discount | Required `code,event_id,ticket_type_id,quantity` | — | 200 `{valid,discount_percent,discount_amount,final_amount}`; 400/404/409 | Authenticated customer; do not expose max/used counts |
| GET `/saved-events/` | List own saved event summaries; saved_events | — | `page,page_size,ordering` | Paginated saved rows with event summary and `saved_at`; 200 | Authenticated owner |
| POST `/saved-events/` | Save event | `{event_id}` | — | 201 `{user_id,event_id,saved_at}`; 400/409 | Authenticated owner |
| DELETE `/saved-events/{event_id}/` | Unsave event | — | — | 204; 404 | Authenticated owner |
| POST `/newsletter/` | Subscribe; newsletter_subscribers | `{email}` | — | 201 first subscription; 200 idempotent already subscribed; 400 invalid | Public, throttled |

## Users, dashboards, activity

| Method and URL | Purpose / tables | Request fields | Query | Response and statuses | Access |
|---|---|---|---|---|---|
| GET `/users/` | Admin user table; users | — | `search,role,is_active,ordering,page,page_size` | Paginated safe summaries; 200 | Admin |
| GET `/users/{user_id}/` | Admin user detail; optional organizer summary | — | — | Safe user/profile; 200/404 | Admin |
| PATCH `/users/{user_id}/` | Admin activate/deactivate | `{is_active}`; other user fields should not be editable through this action | — | Safe updated summary; 200/400/403/404 | Admin |
| GET `/dashboard/customer/` | Customer KPI data; bookings, saved_events, events | — | — | `{booking_count,upcoming_count,saved_count,upcoming_bookings:[...]}`; 200 | Customer |
| GET `/dashboard/organizer/` | Organizer KPIs; events/bookings/tickets | — | Optional date bounds | `{event_count,booking_count,confirmed_count,revenue,check_in_count,recent_bookings:[...]}`; 200 | Organizer scoped to self |
| GET `/dashboard/admin/` | Platform summary; users/events/bookings | — | Optional date bounds | `{user_count,event_count,booking_count,revenue,bookings_by_status:[...]}`; 200 | Admin |
| GET `/activity-logs/` | Admin activity feed; activity_logs | — | `user_id,ordering,page,page_size` | Paginated `{log_id,user_id,actor,action,created_at}`; 200 | Admin |

## Database fields that must not be client writable

Never accept direct writes to `users.password_hash`, `users.is_active` except admin action, `organizers.verified`, `events.organizer_id` except from authenticated identity, coupon `used_count`, booking reference/totals/unit price/status except defined transitions, ticket availability except inventory operations, or activity log fields. This prevents a generic CRUD serializer from bypassing authorization or booking invariants.
