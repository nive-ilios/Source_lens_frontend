import { FileStack, BookOpen, Workflow, MessagesSquare, AlertTriangle, RefreshCw } from 'lucide-react';

const CARDS = [
  { key: 'documents', label: 'Documents Indexed', Icon: FileStack, tone: 'blue' },
  { key: 'pages', label: 'Pages Indexed', Icon: BookOpen, tone: 'cyan' },
  { key: 'flowcharts', label: 'Flowcharts Available', Icon: Workflow, tone: 'indigo' },
  { key: 'queries', label: 'Queries Answered', Icon: MessagesSquare, tone: 'teal' },
];

const fmt = (n) => new Intl.NumberFormat('en', { notation: n >= 100000 ? 'compact' : 'standard' }).format(n);

export default function KnowledgeBaseStats({ stats, loading, error, onRetry, collapsed }) {
  if (error && !stats) {
    return (
      <div className={`stats-error ${collapsed ? 'is-collapsed' : ''}`}>
        <AlertTriangle size={18} />
        {!collapsed && (
          <>
            <p className="stats-error__title">Statistics unavailable</p>
            <p className="stats-error__msg">{error}</p>
          </>
        )}
        <button className="btn btn--ghost btn--sm" onClick={onRetry} title="Retry">
          <RefreshCw size={14} />
          {!collapsed && <span>Retry</span>}
        </button>
      </div>
    );
  }

  return (
    <div className="stats-grid">
      {CARDS.map(({ key, label, Icon, tone }, i) => {
        const value = stats?.[key];
        const unsupported = !loading && (value === null || value === undefined);
        return (
          <div
            key={key}
            className={`stat-card stat-card--${tone} ${unsupported ? 'is-unsupported' : ''}`}
            style={{ animationDelay: `${i * 60}ms` }}
            title={collapsed ? `${label}: ${unsupported ? 'N/A' : value ?? ''}` : undefined}
          >
            <span className="stat-card__icon">
              <Icon size={18} />
            </span>
            <div className="stat-card__body">
              {loading ? (
                <>
                  <span className="skeleton skeleton--num" />
                  <span className="skeleton skeleton--label" />
                </>
              ) : (
                <>
                  <span className="stat-card__value">{unsupported ? '—' : fmt(value)}</span>
                  <span className="stat-card__label">
                    {label}
                    {unsupported && <em className="stat-card__na"> · not provided</em>}
                  </span>
                </>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
