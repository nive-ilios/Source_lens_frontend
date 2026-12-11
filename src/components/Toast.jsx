import { createContext, useCallback, useContext, useRef, useState } from 'react';
import { CheckCircle2, AlertTriangle, Info, X, XCircle } from 'lucide-react';

const ToastContext = createContext(null);

const ICONS = {
  success: CheckCircle2,
  error: XCircle,
  warning: AlertTriangle,
  info: Info,
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const idRef = useRef(0);

  const dismiss = useCallback((id) => {
    setToasts((t) => t.map((x) => (x.id === id ? { ...x, leaving: true } : x)));
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 250);
  }, []);

  const push = useCallback(
    (type, title, message, duration = 4500) => {
      const id = ++idRef.current;
      setToasts((t) => [...t.slice(-3), { id, type, title, message }]);
      if (duration) setTimeout(() => dismiss(id), duration);
      return id;
    },
    [dismiss]
  );

  const api = {
    success: (title, msg, d) => push('success', title, msg, d),
    error: (title, msg, d) => push('error', title, msg, d ?? 7000),
    warning: (title, msg, d) => push('warning', title, msg, d),
    info: (title, msg, d) => push('info', title, msg, d),
    dismiss,
  };

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div className="toast-stack" role="region" aria-live="polite" aria-label="Notifications">
        {toasts.map(({ id, type, title, message, leaving }) => {
          const Icon = ICONS[type];
          return (
            <div key={id} className={`toast toast--${type} ${leaving ? 'is-leaving' : ''}`} role="status">
              <span className="toast__icon">
                <Icon size={18} />
              </span>
              <div className="toast__body">
                <p className="toast__title">{title}</p>
                {message && <p className="toast__msg">{message}</p>}
              </div>
              <button className="toast__close" onClick={() => dismiss(id)} aria-label="Dismiss notification">
                <X size={14} />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside <ToastProvider>');
  return ctx;
}
