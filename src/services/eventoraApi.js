import { API_ENDPOINTS } from '../config/api';
import { apiDelete, apiGet, apiPatch, apiPost } from './apiClient';

export function normalizeList(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.results)) return payload.results;
  if (Array.isArray(payload?.data)) return payload.data;
  return [];
}

export function normalizeUser(payload) {
  const user = payload?.user || payload?.profile || payload?.data || payload;
  if (!user || typeof user !== 'object') return null;
  return {
    ...user,
    user_id: user.user_id ?? user.id,
    full_name: user.full_name ?? user.name ?? user.username
  };
}

export const eventoraApi = {
  getEvents: () => apiGet(API_ENDPOINTS.events),
  getEvent: (id) => apiGet(API_ENDPOINTS.event(id)),
  createEvent: (event) => apiPost(API_ENDPOINTS.events, event),
  updateEvent: (id, patch) => apiPatch(API_ENDPOINTS.event(id), patch),
  deleteEvent: (id) => apiDelete(API_ENDPOINTS.event(id)),
  getCategories: () => apiGet(API_ENDPOINTS.categories),
  createCategory: (category) => apiPost(API_ENDPOINTS.categories, category),
  getBookings: () => apiGet(API_ENDPOINTS.bookings),
  createBooking: (booking) => apiPost(API_ENDPOINTS.bookings, booking),
  updateBooking: (id, patch) => apiPatch(API_ENDPOINTS.booking(id), patch),
  getSavedEvents: () => apiGet(API_ENDPOINTS.savedEvents),
  saveEvent: (eventId) => apiPost(API_ENDPOINTS.savedEvents, { event_id: eventId }),
  unsaveEvent: (eventId) => apiDelete(API_ENDPOINTS.savedEvent(eventId)),
  getUsers: () => apiGet(API_ENDPOINTS.users),
  updateUser: (id, patch) => apiPatch(API_ENDPOINTS.user(id), patch),
  updateProfile: (patch) => apiPatch(API_ENDPOINTS.profile, patch),
  login: (credentials) => apiPost(API_ENDPOINTS.login, credentials),
  googleLogin: (idToken) => apiPost(API_ENDPOINTS.googleLogin, { id_token: idToken }),
  register: (user) => apiPost(API_ENDPOINTS.register, user),
  getCurrentUser: () => apiGet(API_ENDPOINTS.currentUser),
  logout: () => apiPost(API_ENDPOINTS.logout, {}),
  requestPasswordReset: (email) => apiPost(API_ENDPOINTS.passwordReset, { email }),
  subscribeNewsletter: (email) => apiPost(API_ENDPOINTS.newsletter, { email }),
  getActivityLogs: () => apiGet(API_ENDPOINTS.activityLogs),
  validateCoupon: (code, eventId) => apiPost(API_ENDPOINTS.coupons, { code, event_id: eventId })
};
