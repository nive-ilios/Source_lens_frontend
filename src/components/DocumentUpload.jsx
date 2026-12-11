import { useEffect, useRef, useState } from 'react';
import { UploadCloud, FileText, X, CheckCircle2, XCircle, Loader2, RotateCcw } from 'lucide-react';
import { uploadDocument, validateFile, formatBytes } from '../services/documentService';
import { getErrorMessage } from '../services/api';
import { useToast } from './Toast';
import config from '../config';

/**
 * Drag-and-drop document uploader.
 * status: idle | selected | uploading | processing | success | error
 */
export default function DocumentUpload({ onSuccess, onBusyChange, onDone }) {
  const [file, setFile] = useState(null);
  const [status, setStatus] = useState('idle');
  const [progress, setProgress] = useState(0);
  const [message, setMessage] = useState('');
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef(null);
  const abortRef = useRef(null);
  const dragDepth = useRef(0);
  const toast = useToast();

  const busy = status === 'uploading' || status === 'processing';
  useEffect(() => onBusyChange?.(busy), [busy, onBusyChange]);
  useEffect(() => () => abortRef.current?.abort(), []);

  const accept = config.upload.acceptedTypes.join(',');

  const choose = (f) => {
    if (!f || busy) return;
    const err = validateFile(f);
    if (err) {
      toast.warning('File not accepted', err);
      return;
    }
    setFile(f);
    setStatus('selected');
    setProgress(0);
    setMessage('');
  };

  const reset = () => {
    if (busy) return;
    setFile(null);
    setStatus('idle');
    setProgress(0);
    setMessage('');
    if (inputRef.current) inputRef.current.value = '';
  };

  const upload = async () => {
    if (!file || busy) return; // prevents duplicate submissions
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    setStatus('uploading');
    setProgress(0);
    setMessage('');
    try {
      const res = await uploadDocument(file, {
        signal: ctrl.signal,
        onProgress: (p) => {
          setProgress(p);
          if (p >= 100) setStatus('processing');
        },
      });
      setProgress(100);
      setStatus('success');
      const msg = res.message || `${file.name} was uploaded successfully.`;
      setMessage(msg);
      toast.success('Document uploaded', msg);
      onSuccess?.(res);
    } catch (err) {
      if (err?.code === 'ERR_CANCELED') {
        setStatus('selected');
        setProgress(0);
        toast.info('Upload cancelled');
        return;
      }
      const msg = err?.response || err?.request ? getErrorMessage(err) : err?.message || getErrorMessage(err);
      setStatus('error');
      setMessage(msg);
      toast.error('Upload failed', msg);
    } finally {
      abortRef.current = null;
    }
  };

  const dragProps = {
    onDragEnter: (e) => {
      e.preventDefault();
      dragDepth.current++;
      if (!busy) setDragging(true);
    },
    onDragOver: (e) => e.preventDefault(),
    onDragLeave: (e) => {
      e.preventDefault();
      dragDepth.current--;
      if (dragDepth.current <= 0) setDragging(false);
    },
    onDrop: (e) => {
      e.preventDefault();
      dragDepth.current = 0;
      setDragging(false);
      const files = e.dataTransfer.files;
      if (files.length > 1) toast.info('One file at a time', 'Only the first file was selected.');
      choose(files[0]);
    },
  };

  const ext = file?.name.split('.').pop()?.toUpperCase();

  return (
    <div className="uploader">
      <div
        className={`dropzone ${dragging ? 'is-dragging' : ''} ${file ? 'has-file' : ''} ${busy ? 'is-disabled' : ''}`}
        {...dragProps}
        onClick={() => !busy && inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && !busy && inputRef.current?.click()}
        aria-label="Upload a document: drop a file or press to browse"
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          hidden
          onChange={(e) => choose(e.target.files?.[0])}
        />
        <div className="dropzone__icon">
          <UploadCloud size={30} />
        </div>
        <p className="dropzone__title">
          {dragging ? 'Release to add your file' : <>Drag &amp; drop your document here</>}
        </p>
        <p className="dropzone__sub">
          or <span className="dropzone__browse">browse files</span>
        </p>
        <div className="dropzone__types">
          {config.upload.acceptedTypes.map((t) => (
            <span key={t} className="type-tag">{t.replace('.', '').toUpperCase()}</span>
          ))}
          {config.upload.maxSizeMb > 0 && <span className="type-tag type-tag--muted">Max {config.upload.maxSizeMb} MB</span>}
        </div>
      </div>

      {file && (
        <div className={`file-card file-card--${status}`}>
          <div className="file-card__row">
            <span className="file-card__icon">
              <FileText size={20} />
              {ext && <em>{ext.slice(0, 4)}</em>}
            </span>
            <div className="file-card__info">
              <span className="file-card__name" title={file.name}>{file.name}</span>
              <span className="file-card__meta">
                {formatBytes(file.size)}
                {status === 'uploading' && ` · Uploading ${progress}%`}
                {status === 'processing' && ' · Processing on server…'}
                {status === 'success' && ' · Uploaded'}
                {status === 'error' && ' · Failed'}
              </span>
            </div>
            <span className="file-card__state">
              {busy && <Loader2 size={18} className="spin" />}
              {status === 'success' && <CheckCircle2 size={20} className="ok" />}
              {status === 'error' && <XCircle size={20} className="err" />}
              {(status === 'selected' || status === 'error' || status === 'success') && (
                <button className="icon-btn icon-btn--sm" onClick={reset} aria-label="Remove file" title="Remove">
                  <X size={15} />
                </button>
              )}
            </span>
          </div>

          {(busy || status === 'success' || status === 'error') && (
            <div className="progress" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
              <div
                className={`progress__bar ${status === 'processing' ? 'is-indeterminate' : ''}`}
                style={{ width: `${status === 'error' ? Math.max(progress, 4) : progress}%` }}
              />
            </div>
          )}

          {message && <p className={`file-card__msg ${status === 'error' ? 'err' : 'ok'}`}>{message}</p>}
        </div>
      )}

      <div className="uploader__actions">
        {busy ? (
          <button className="btn btn--ghost" onClick={() => abortRef.current?.abort()}>
            Cancel upload
          </button>
        ) : (
          <button className="btn btn--ghost" onClick={onDone}>
            {status === 'success' ? 'Close' : 'Cancel'}
          </button>
        )}

        {status === 'success' ? (
          <button className="btn btn--primary" onClick={reset}>
            <UploadCloud size={16} /> Upload another
          </button>
        ) : status === 'error' ? (
          <button className="btn btn--primary" onClick={upload}>
            <RotateCcw size={16} /> Retry upload
          </button>
        ) : (
          <button className="btn btn--primary" onClick={upload} disabled={!file || busy}>
            {busy ? <Loader2 size={16} className="spin" /> : <UploadCloud size={16} />}
            {busy ? (status === 'processing' ? 'Processing…' : 'Uploading…') : 'Upload document'}
          </button>
        )}
      </div>
    </div>
  );
}
