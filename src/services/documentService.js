import api, { isObject, pick } from './api';
import config from '../config';

/**
 * Uploads a single document as multipart/form-data.
 * `onProgress` receives a percentage (0-100) from real upload progress events.
 * Resolves with { message, raw } only when the backend confirms success.
 */
export async function uploadDocument(file, { onProgress, signal } = {}) {
  const form = new FormData();
  form.append(config.fields.uploadFile, file);

  const { data } = await api.post(config.endpoints.upload, form, {
    signal,
    // Axios detects FormData and lets the browser set the
    // `multipart/form-data; boundary=...` header automatically.
    timeout: 0, // large files may take a while
    onUploadProgress: (e) => {
      if (onProgress && e.total) onProgress(Math.round((e.loaded / e.total) * 100));
    },
  });

  // Some backends return HTTP 200 with an error flag in the body.
  if (isObject(data)) {
    const failed =
      data.success === false ||
      data.ok === false ||
      ['error', 'failed', 'failure'].includes(String(data.status).toLowerCase());
    if (failed) throw new Error(pick(data, ['message', 'error', 'detail']) || 'Upload was rejected by the server.');
  }

  const message =
    (typeof data === 'string' && data) || pick(data, ['message', 'detail', 'status']) || null;
  return { message: typeof message === 'string' ? message : null, raw: data };
}

/** Whether the optional document list endpoint is configured. */
export const hasDocumentListApi = () => Boolean(config.endpoints.documents);

/**
 * Fetches the indexed document list (only if VITE_DOCUMENTS_ENDPOINT is set).
 * Returns Array<{ id, name, status, size, pages, uploadedAt }>.
 */
export async function getDocuments({ signal } = {}) {
  if (!hasDocumentListApi()) return [];
  const { data } = await api.get(config.endpoints.documents, { signal });
  const list = Array.isArray(data) ? data : pick(data, ['documents', 'items', 'results', 'data', 'files']);
  if (!Array.isArray(list)) return [];
  return list.map((d, i) => {
    if (typeof d === 'string') return { id: d + i, name: d, status: null, size: null, pages: null, uploadedAt: null };
    return {
      id: pick(d, ['id', '_id', 'document_id', 'uuid']) ?? i,
      name: pick(d, ['name', 'filename', 'file_name', 'title', 'document_name']) ?? 'Untitled',
      status: pick(d, ['status', 'state', 'index_status']) ?? null,
      size: pick(d, ['size', 'file_size', 'bytes']) ?? null,
      pages: pick(d, ['pages', 'page_count', 'total_pages']) ?? null,
      uploadedAt: pick(d, ['uploaded_at', 'created_at', 'uploadedAt', 'createdAt', 'date']) ?? null,
    };
  });
}

/** Client-side validation based on configured accepted types / max size. */
export function validateFile(file) {
  const ext = '.' + (file.name.split('.').pop() || '').toLowerCase();
  const { acceptedTypes, maxSizeMb } = config.upload;
  if (acceptedTypes.length && !acceptedTypes.includes(ext)) {
    return `Unsupported file type "${ext}". Allowed: ${acceptedTypes.join(', ')}`;
  }
  if (maxSizeMb && file.size > maxSizeMb * 1024 * 1024) {
    return `File exceeds the ${maxSizeMb} MB limit.`;
  }
  if (file.size === 0) return 'The selected file is empty.';
  return null;
}

export function formatBytes(bytes) {
  if (bytes == null || Number.isNaN(Number(bytes))) return '';
  const b = Number(bytes);
  if (b < 1024) return `${b} B`;
  const units = ['KB', 'MB', 'GB'];
  let v = b / 1024;
  let u = 0;
  while (v >= 1024 && u < units.length - 1) {
    v /= 1024;
    u++;
  }
  return `${v.toFixed(v < 10 ? 1 : 0)} ${units[u]}`;
}
