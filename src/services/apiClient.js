import { API_BASE_URL, API_ENDPOINTS } from '../config/api';

let accessToken = null;

export class ApiError extends Error {
  constructor(message, { status = 0, code = 'API_ERROR', details = null } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export function setAccessToken(token) {
  accessToken = token || null;
}

export function clearAccessToken() {
  accessToken = null;
}

function readErrorMessage(payload, status, path) {
  if (typeof payload === 'string' && payload.trim() && !/^\s*(?:<!doctype\s+html|<html|<head|<body)/i.test(payload)) {
    return payload;
  }
  const message = payload?.detail || payload?.message || payload?.error;
  if (typeof message === 'string') return message;
  if (status === 401 && path === API_ENDPOINTS.login) return 'Email or password is incorrect.';
  if (status === 401) return 'Your session has expired. Please sign in again.';
  if (status === 403) return 'You do not have permission to complete this action.';
  if (status >= 500) return 'The server could not complete the request. Please try again later.';

  if (payload && typeof payload === 'object') {
    for (const [field, value] of Object.entries(payload)) {
      const fieldMessage = Array.isArray(value) ? value.find((item) => typeof item === 'string') : value;
      if (typeof fieldMessage === 'string' && fieldMessage.trim()) {
        if (field === 'non_field_errors' || field === 'detail') return fieldMessage;
        const label = field.replaceAll('_', ' ');
        return `${label.charAt(0).toUpperCase()}${label.slice(1)}: ${fieldMessage}`;
      }
    }
  }
  return 'The request could not be completed. Check your details and try again.';
}

export async function apiRequest(path, { method = 'GET', body, headers = {}, timeoutMs = 12000, signal } = {}) {
  if (!API_BASE_URL) {
    throw new ApiError('Eventora is not connected to its service yet. Please try again later.', { code: 'API_NOT_CONFIGURED' });
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(new DOMException('Request timed out', 'TimeoutError')), timeoutMs);
  const abortFromCaller = () => controller.abort(signal?.reason);
  signal?.addEventListener('abort', abortFromCaller, { once: true });

  const requestHeaders = new Headers(headers);
  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;
  if (body !== undefined && !isFormData && !requestHeaders.has('Content-Type')) {
    requestHeaders.set('Content-Type', 'application/json');
  }
  if (accessToken) requestHeaders.set('Authorization', `Bearer ${accessToken}`);

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers: requestHeaders,
      body: body === undefined ? undefined : isFormData ? body : JSON.stringify(body),
      credentials: 'include',
      signal: controller.signal
    });

    const contentType = response.headers.get('content-type') || '';
    let payload = null;
    if (response.status !== 204) {
      if (contentType.includes('application/json')) {
        payload = await response.json().catch(() => null);
      } else {
        payload = await response.text().catch(() => '');
      }
    }

    if (!response.ok) {
      const isLoginRequest = path === API_ENDPOINTS.login;
      const error = new ApiError(readErrorMessage(payload, response.status, path), {
        status: response.status,
        code: response.status === 401 ? (isLoginRequest ? 'INVALID_CREDENTIALS' : 'SESSION_EXPIRED') : 'HTTP_ERROR',
        details: payload
      });
      if (response.status === 401 && !isLoginRequest && typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('eventora:session-expired'));
      }
      throw error;
    }
    return payload;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (controller.signal.aborted) {
      const timedOut = controller.signal.reason?.name === 'TimeoutError';
      throw new ApiError(timedOut ? 'Eventora is taking longer than expected. Please try again.' : 'The request was cancelled.', {
        code: timedOut ? 'TIMEOUT' : 'ABORTED'
      });
    }
    throw new ApiError('Eventora cannot reach its service right now. Please try again shortly.', {
      code: 'NETWORK_ERROR', details: error
    });
  } finally {
    clearTimeout(timeout);
    signal?.removeEventListener('abort', abortFromCaller);
  }
}

export const apiGet = (path, options) => apiRequest(path, options);
export const apiPost = (path, body, options = {}) => apiRequest(path, { ...options, method: 'POST', body });
export const apiPatch = (path, body, options = {}) => apiRequest(path, { ...options, method: 'PATCH', body });
export const apiDelete = (path, options = {}) => apiRequest(path, { ...options, method: 'DELETE' });
