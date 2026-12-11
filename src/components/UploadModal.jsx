import { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, FilePlus2 } from 'lucide-react';
import DocumentUpload from './DocumentUpload';

export default function UploadModal({ open, onClose, onSuccess }) {
  const [busy, setBusy] = useState(false);
  const [instance, setInstance] = useState(0);

  const close = useCallback(() => {
    if (!busy) onClose();
  }, [busy, onClose]);

  // Fresh uploader state each time the modal opens
  useEffect(() => {
    if (open) setInstance((i) => i + 1);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && close();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, close]);

  if (!open) return null;

  return createPortal(
    <div className="modal-overlay" onMouseDown={(e) => e.target === e.currentTarget && close()}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="upload-title">
        <div className="modal__glow" aria-hidden />
        <header className="modal__header">
          <span className="modal__icon"><FilePlus2 size={20} /></span>
          <div>
            <h3 id="upload-title">Add Document</h3>
            <p>Upload a file to index it into your knowledge base.</p>
          </div>
          <button className="icon-btn" onClick={close} disabled={busy} aria-label="Close" title={busy ? 'Upload in progress' : 'Close'}>
            <X size={18} />
          </button>
        </header>
        <DocumentUpload key={instance} onSuccess={onSuccess} onBusyChange={setBusy} onDone={close} />
      </div>
    </div>,
    document.body
  );
}
