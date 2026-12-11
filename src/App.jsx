import { useCallback, useEffect, useRef, useState } from 'react';
import Sidebar from './components/Sidebar';
import ChatWindow from './components/ChatWindow';
import UploadModal from './components/UploadModal';
import { getKnowledgeBaseStats } from './services/knowledgeBaseService';
import { getDocuments, hasDocumentListApi } from './services/documentService';
import { getErrorMessage } from './services/api';

export default function App() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);

  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(true);
  const [statsError, setStatsError] = useState(null);

  const [documents, setDocuments] = useState([]);
  const [docsLoading, setDocsLoading] = useState(hasDocumentListApi());
  const [docsError, setDocsError] = useState(null);

  const statsAbort = useRef(null);
  const docsAbort = useRef(null);

  const loadStats = useCallback(async ({ silent = false } = {}) => {
    statsAbort.current?.abort();
    const ctrl = new AbortController();
    statsAbort.current = ctrl;
    if (!silent) setStatsLoading(true);
    try {
      const data = await getKnowledgeBaseStats({ signal: ctrl.signal });
      setStats(data);
      setStatsError(null);
    } catch (err) {
      if (err?.code === 'ERR_CANCELED') return;
      setStatsError(getErrorMessage(err));
    } finally {
      if (statsAbort.current === ctrl) setStatsLoading(false);
    }
  }, []);

  const loadDocuments = useCallback(async () => {
    if (!hasDocumentListApi()) return;
    docsAbort.current?.abort();
    const ctrl = new AbortController();
    docsAbort.current = ctrl;
    setDocsLoading(true);
    try {
      setDocuments(await getDocuments({ signal: ctrl.signal }));
      setDocsError(null);
    } catch (err) {
      if (err?.code === 'ERR_CANCELED') return;
      setDocsError(getErrorMessage(err));
    } finally {
      if (docsAbort.current === ctrl) setDocsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStats();
    loadDocuments();
    return () => {
      statsAbort.current?.abort();
      docsAbort.current?.abort();
    };
  }, [loadStats, loadDocuments]);

  const handleUploadSuccess = useCallback(() => {
    loadStats();
    loadDocuments();
  }, [loadStats, loadDocuments]);

  return (
    <div className={`app-shell ${collapsed ? 'is-collapsed' : ''}`}>
      <div className="bg-orb bg-orb--one" aria-hidden />
      <div className="bg-orb bg-orb--two" aria-hidden />
      <div className="bg-grid" aria-hidden />

      <Sidebar
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((c) => !c)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        stats={stats}
        statsLoading={statsLoading}
        statsError={statsError}
        onRetryStats={() => loadStats()}
        documents={documents}
        docsLoading={docsLoading}
        docsError={docsError}
        onRetryDocs={loadDocuments}
        onAddDocument={() => {
          setUploadOpen(true);
          setMobileOpen(false);
        }}
      />

      {mobileOpen && <div className="sidebar-backdrop" onClick={() => setMobileOpen(false)} />}

      <main className="main-area">
        <ChatWindow
          onOpenSidebar={() => setMobileOpen(true)}
          onAddDocument={() => setUploadOpen(true)}
          onAnswered={() => loadStats({ silent: true })}
        />
      </main>

      <UploadModal
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        onSuccess={handleUploadSuccess}
      />
    </div>
  );
}
