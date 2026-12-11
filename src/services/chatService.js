import api, { isObject, pick } from './api';
import config from '../config';

/**
 * Sends a question to the chatbot endpoint and returns a normalised response:
 *   { answer: string, sources: Array<{ name, page, url }>, raw: any }
 *
 * The normaliser only *reads* what the backend returns – it never invents
 * answers or sources. Adjust the key lists below to match your API.
 */
export async function sendChatMessage(question, { signal } = {}) {
  const payload = { [config.fields.chatQuestion]: question };
  const { data } = await api.post(config.endpoints.chat, payload, {
    signal,
    headers: { 'Content-Type': 'application/json' },
  });
  return normalizeChatResponse(data);
}

const ANSWER_KEYS = ['answer', 'response', 'result', 'output', 'reply', 'text', 'message', 'content'];
const SOURCE_LIST_KEYS = ['sources', 'source_documents', 'sourceDocuments', 'references', 'citations', 'documents', 'context'];
const SOURCE_NAME_KEYS = ['name', 'title', 'document', 'document_name', 'documentName', 'filename', 'file_name', 'fileName', 'source'];
const SOURCE_PAGE_KEYS = ['page', 'page_number', 'pageNumber', 'pages', 'page_no', 'page_label'];
const SOURCE_URL_KEYS = ['url', 'link', 'source_url', 'sourceUrl', 'href', 'reference_url', 'document_url'];

export function normalizeChatResponse(data) {
  if (typeof data === 'string') return { answer: data, sources: [], raw: data };

  // Some APIs wrap the payload: { data: {...} }
  const body = isObject(data?.data) && !pick(data, ANSWER_KEYS) ? data.data : data;

  let answer = pick(body, ANSWER_KEYS);
  if (isObject(answer)) answer = pick(answer, ANSWER_KEYS) ?? JSON.stringify(answer, null, 2);
  if (answer === undefined) {
    throw new Error('The server responded, but no answer field was found in the response.');
  }

  const rawSources = pick(body, SOURCE_LIST_KEYS);
  const sources = Array.isArray(rawSources) ? dedupe(rawSources.map(normalizeSource).filter(Boolean)) : [];

  return { answer: String(answer), sources, raw: data };
}

function normalizeSource(item) {
  if (typeof item === 'string') {
    return { name: item, page: null, url: isUrl(item) ? item : null };
  }
  if (!isObject(item)) return null;
  const meta = isObject(item.metadata) ? item.metadata : {};

  const name = pick(item, SOURCE_NAME_KEYS) ?? pick(meta, SOURCE_NAME_KEYS);
  const page = pick(item, SOURCE_PAGE_KEYS) ?? pick(meta, SOURCE_PAGE_KEYS);
  const url = pick(item, SOURCE_URL_KEYS) ?? pick(meta, SOURCE_URL_KEYS);

  if (!name && !url) return null;
  const displayName = typeof name === 'string' ? name.split(/[\\/]/).pop() : String(name ?? url);
  return {
    name: displayName,
    page: page ?? null,
    url: isUrl(url) ? url : isUrl(name) ? name : null,
  };
}

function isUrl(v) {
  return typeof v === 'string' && /^(https?:\/\/|\/)/i.test(v);
}

function dedupe(list) {
  const seen = new Set();
  return list.filter((s) => {
    const key = `${s.name}|${s.page}|${s.url}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
