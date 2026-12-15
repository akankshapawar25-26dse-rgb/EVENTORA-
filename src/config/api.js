const configuredBaseUrl = import.meta.env?.VITE_API_BASE_URL?.trim() || '';

export const API_BASE_URL = configuredBaseUrl.replace(/\/+$/, '');
export const SEED_DATA_ENABLED = import.meta.env?.VITE_ENABLE_SEED_DATA !== 'false';

export const API_ENDPOINTS = Object.freeze({
  csrf: '/auth/csrf/',
  googleLogin: '/auth/google/',
  refresh: '/auth/token/refresh/',
  login: '/auth/login/',
  register: '/auth/register/',
  currentUser: '/auth/me/',
  logout: '/auth/logout/',
  passwordReset: '/auth/password-reset/',
  users: '/users/',
  user: (id) => `/users/${encodeURIComponent(id)}/`,
  profile: '/profile/',
  events: '/events/',
  event: (id) => `/events/${encodeURIComponent(id)}/`,
  categories: '/categories/',
  category: (id) => `/categories/${encodeURIComponent(id)}/`,
  bookings: '/bookings/',
  booking: (id) => `/bookings/${encodeURIComponent(id)}/`,
  savedEvents: '/saved-events/',
  savedEvent: (id) => `/saved-events/${encodeURIComponent(id)}/`,
  coupons: '/coupons/validate/',
  activityLogs: '/activity-logs/',
  newsletter: '/newsletter/'
});
