import { memo, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Copy, Check, FileText, ExternalLink, AlertTriangle, RotateCcw, User } from 'lucide-react';
import AiAvatar from './AiAvatar';
import config from '../config';

const timeFmt = new Intl.DateTimeFormat([], { hour: '2-digit', minute: '2-digit' });

function resolveUrl(url) {
  if (!url) return null;
  return url.startsWith('/') ? `${config.apiBaseUrl}${url}` : url;
}

function formatPage(page) {
  if (page === null || page === undefined || page === '') return null;
  if (Array.isArray(page)) return page.length > 1 ? `pp. ${page.join(', ')}` : `p. ${page[0]}`;
  return `p. ${page}`;
}

function ChatMessage({ message, onRetry }) {
  const { role, content, sources = [], timestamp, error } = message;
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard not available */
    }
  };

  if (role === 'user') {
    return (
      <div className="msg msg--user">
        <div className="msg__stack">
          <div className="msg__bubble msg__bubble--user">{content}</div>
          <span className="msg__time">{timeFmt.format(timestamp)}</span>
        </div>
        <span className="user-avatar" aria-hidden><User size={16} /></span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="msg msg--ai">
        <span className="error-avatar" aria-hidden><AlertTriangle size={16} /></span>
        <div className="msg__stack">
          <div className="msg__bubble msg__bubble--error">
            <p className="msg__error-title">Couldn't get a response</p>
            <p className="msg__error-text">{content}</p>
            {onRetry && (
              <button className="btn btn--ghost btn--sm" onClick={onRetry}>
                <RotateCcw size={14} /> Try again
              </button>
            )}
          </div>
          <span className="msg__time">{timeFmt.format(timestamp)}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="msg msg--ai">
      <AiAvatar size="sm" />
      <div className="msg__stack">
        <div className="msg__bubble msg__bubble--ai">
          <div className="markdown">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                a: ({ node, ...props }) => <a {...props} target="_blank" rel="noopener noreferrer" />,
              }}
            >
              {content}
            </ReactMarkdown>
          </div>

          {sources.length > 0 && (
            <div className="sources">
              <p className="sources__label">Sources</p>
              <div className="sources__list">
                {sources.map((s, i) => {
                  const href = resolveUrl(s.url);
                  const page = formatPage(s.page);
                  const inner = (
                    <>
                      <FileText size={13} className="source-chip__icon" />
                      <span className="source-chip__name">{s.name}</span>
                      {page && <span className="source-chip__page">{page}</span>}
                      {href && <ExternalLink size={12} className="source-chip__ext" />}
                    </>
                  );
                  return href ? (
                    <a key={i} className="source-chip is-link" href={href} target="_blank" rel="noopener noreferrer" title={s.name}>
                      {inner}
                    </a>
                  ) : (
                    <span key={i} className="source-chip" title={s.name}>{inner}</span>
                  );
                })}
              </div>
            </div>
          )}
        </div>
        <div className="msg__actions">
          <span className="msg__time">{timeFmt.format(timestamp)}</span>
          <button className="msg__action" onClick={copy} aria-label="Copy answer" title="Copy">
            {copied ? <Check size={13} /> : <Copy size={13} />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default memo(ChatMessage);
