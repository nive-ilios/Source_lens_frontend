import axios from 'axios';
import config from '../config';

/**
 * Shared Axios instance used by every service.
 * Add auth headers here (e.g. Authorization) if your backend requires them.
 */
const api = axios.create({
  baseURL: config.apiBaseUrl,
  timeout: config.timeout,
  headers: { Accept: 'application/json' },
});

// Example: attach a token if you store one.
// api.interceptors.request.use((req) => {
//   const token = localStorage.getItem('token');
//   if (token) req.headers.Authorization = `Bearer ${token}`;
//   return req;
// });

/**
 * Converts any Axios / network error into a readable message.
 */
export function getErrorMessage(error) {
  if (axios.isCancel(error) || error?.code === 'ERR_CANCELED') {
    return 'Request was cancelled.';
  }
  if (error?.code === 'ECONNABORTED') {
    return 'The server took too long to respond. Please try again.';
  }
  if (error?.response) {
    const { status, data } = error.response;
    const detail =
      (typeof data === 'string' && data.length < 300 && data) ||
      data?.detail?.toString?.() ||
      data?.message ||
      data?.error ||
      null;
    if (detail) return `${detail} (HTTP ${status})`;
    if (status === 404) return 'Endpoint not found (HTTP 404). Check your API configuration.';
    if (status === 413) return 'File is too large for the server (HTTP 413).';
    if (status >= 500) return `Server error (HTTP ${status}). Please try again later.`;
    return `Request failed (HTTP ${status}).`;
  }
  if (error?.request) {
    return 'Unable to reach the server. Check that the backend is running and CORS is enabled.';
  }
  return error?.message || 'An unexpected error occurred.';
}

/** Returns true when a value is a non-empty plain object. */
export const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

/** Returns the first defined (non-null) value among keys of an object. */
export function pick(obj, keys) {
  if (!isObject(obj)) return undefined;
  for (const k of keys) {
    if (obj[k] !== undefined && obj[k] !== null && obj[k] !== '') return obj[k];
  }
  return undefined;
}

export default api;
