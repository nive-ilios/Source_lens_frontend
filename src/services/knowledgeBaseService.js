import api, { isObject, pick } from './api';
import config from '../config';

/**
 * Fetches knowledge-base statistics.
 * Returns { documents, pages, flowcharts, queries } where each value is a
 * number, or `null` when the backend does not provide it.
 */
export async function getKnowledgeBaseStats({ signal } = {}) {
  const { data } = await api.get(config.endpoints.kbStats, { signal });
  return normalizeStats(data);
}

const STAT_KEYS = {
  documents: ['total_documents', 'totalDocuments', 'documents_indexed', 'documentsIndexed', 'document_count', 'documentCount', 'documents', 'docs'],
  pages: ['total_pages', 'totalPages', 'pages_indexed', 'pagesIndexed', 'page_count', 'pageCount', 'pages'],
  flowcharts: ['total_flowcharts', 'totalFlowcharts', 'flowcharts_available', 'flowchartsAvailable', 'flowchart_count', 'flowchartCount', 'flowcharts'],
  queries: ['total_queries', 'totalQueries', 'queries_answered', 'queriesAnswered', 'query_count', 'queryCount', 'queries'],
};

export function normalizeStats(data) {
  const body = isObject(data?.data) ? data.data : isObject(data?.stats) ? data.stats : data;
  const out = {};
  for (const [stat, keys] of Object.entries(STAT_KEYS)) {
    const v = pick(body, keys);
    const n = Array.isArray(v) ? v.length : Number(v);
    out[stat] = v === undefined || Number.isNaN(n) ? null : n;
  }
  return out;
}
