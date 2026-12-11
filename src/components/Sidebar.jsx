import {
  ChevronsLeft,
  ChevronsRight,
  FilePlus2,
  X,
  Database,
  FileText,
  CheckCircle2,
  Loader2,
  AlertCircle,
  Clock,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import KnowledgeBaseStats from './KnowledgeBaseStats';
import { hasDocumentListApi, formatBytes } from '../services/documentService';
import iliosLogo from '../Ilios Digital Logo 3.png';

export default function Sidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  stats,
  statsLoading,
  statsError,
  onRetryStats,
  documents,
  docsLoading,
  docsError,
  onRetryDocs,
  onAddDocument,
}) {
  const online = !statsError && !statsLoading && stats;

  return (
    <aside className={`sidebar ${collapsed ? 'is-collapsed' : ''} ${mobileOpen ? 'is-mobile-open' : ''}`}>
      <div className="sidebar__header">
        <div className="brand">
          <img src={iliosLogo} alt="Ilios Digital" className="brand__logo" />
          <div className="brand__text">
            <span className="brand__name">AI Knowledge</span>
            <span className="brand__sub">Assistant</span>
          </div>
        </div>
        <button className="icon-btn sidebar__collapse" onClick={onToggleCollapse} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} title={collapsed ? 'Expand' : 'Collapse'}>
          {collapsed ? <ChevronsRight size={18} /> : <ChevronsLeft size={18} />}
        </button>
        <button className="icon-btn sidebar__close" onClick={onCloseMobile} aria-label="Close sidebar">
          <X size={18} />
        </button>
      </div>

      <div className="sidebar__scroll">
        <div className="section-label">
          <Database size={14} />
          <span>Knowledge Base</span>
          {statsLoading && stats && <Loader2 size={12} className="spin section-label__spinner" />}
        </div>

        <KnowledgeBaseStats
          stats={stats}
          loading={statsLoading && !stats}
          error={statsError}
          onRetry={onRetryStats}
          collapsed={collapsed}
        />

        {hasDocumentListApi() && !collapsed && (
          <>
            <div className="section-label">
              <FileText size={14} />
              <span>Documents</span>
              {documents.length > 0 && <span className="section-label__count">{documents.length}</span>}
            </div>
            <DocumentList documents={documents} loading={docsLoading} error={docsError} onRetry={onRetryDocs} />
          </>
        )}
      </div>

      <div className="sidebar__footer">
        <button className="btn btn--primary btn--block add-doc-btn" onClick={onAddDocument} title="Add Document">
          <FilePlus2 size={18} />
          <span className="btn__label">Add Document</span>
        </button>
        <div className={`conn-status ${online ? 'is-online' : statsError ? 'is-offline' : ''}`}>
          <span className="conn-status__dot" />
          <span className="conn-status__text">
            {statsLoading && !stats ? 'Connecting…' : online ? 'Backend connected' : 'Backend unreachable'}
          </span>
          <ShieldCheck size={14} className="conn-status__icon" />
        </div>
      </div>
    </aside>
  );
}

function statusMeta(status) {
  const s = String(status || '').toLowerCase();
  if (/(index|complete|done|ready|success|processed)/.test(s)) return { cls: 'ok', Icon: CheckCircle2 };
  if (/(process|pending|queue|running|upload|progress)/.test(s)) return { cls: 'busy', Icon: Clock };
  if (/(fail|error)/.test(s)) return { cls: 'err', Icon: AlertCircle };
  return null;
}

function DocumentList({ documents, loading, error, onRetry }) {
  if (loading && documents.length === 0) {
    return (
      <ul className="doc-list">
        {[0, 1, 2].map((i) => (
          <li key={i} className="doc-item doc-item--skeleton">
            <span className="skeleton skeleton--icon" />
            <span className="skeleton skeleton--line" />
          </li>
        ))}
      </ul>
    );
  }
  if (error) {
    return (
      <div className="inline-error">
        <AlertCircle size={14} />
        <span>Couldn't load documents</span>
        <button className="link-btn" onClick={onRetry}>
          <RefreshCw size={12} /> Retry
        </button>
      </div>
    );
  }
  if (documents.length === 0) {
    return <p className="muted-note">No documents indexed yet.</p>;
  }
  return (
    <ul className="doc-list">
      {documents.map((d) => {
        const meta = statusMeta(d.status);
        return (
          <li key={d.id} className="doc-item" title={d.name}>
            <span className="doc-item__icon">
              <FileText size={15} />
            </span>
            <div className="doc-item__body">
              <span className="doc-item__name">{d.name}</span>
              <span className="doc-item__meta">
                {[d.pages != null && `${d.pages} pages`, d.size != null && formatBytes(d.size)].filter(Boolean).join(' · ')}
              </span>
            </div>
            {meta && (
              <span className={`status-pill status-pill--${meta.cls}`} title={d.status}>
                <meta.Icon size={11} />
                <span>{d.status}</span>
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );
}
