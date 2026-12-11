/**
 * Centralised frontend configuration.
 *
 * Every backend-specific value (base URL, routes, field names) is read from
 * environment variables so you can connect your real backend by editing `.env`
 * only – no component code needs to change.
 */
const env = import.meta.env;

const trimSlash = (s = '') => s.replace(/\/+$/, '');

export const config = {
  apiBaseUrl: trimSlash(env.VITE_API_BASE_URL || 'http://localhost:8000'),
  timeout: Number(env.VITE_API_TIMEOUT) || 60000,

  endpoints: {
    chat: env.VITE_CHAT_ENDPOINT || '/chat',
    kbStats: env.VITE_KB_STATS_ENDPOINT || '/knowledge-base/stats',
    upload: env.VITE_UPLOAD_ENDPOINT || '/documents/upload',
    // Optional. Empty string disables the document list feature.
    documents: env.VITE_DOCUMENTS_ENDPOINT || '',
  },

  fields: {
    chatQuestion: env.VITE_CHAT_QUESTION_FIELD || 'question',
    uploadFile: env.VITE_UPLOAD_FILE_FIELD || 'file',
  },

  upload: {
    acceptedTypes: (env.VITE_ACCEPTED_FILE_TYPES || '.pdf,.docx,.txt')
      .split(',')
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean),
    maxSizeMb: Number(env.VITE_MAX_UPLOAD_MB) || 0,
  },
};

export default config;
