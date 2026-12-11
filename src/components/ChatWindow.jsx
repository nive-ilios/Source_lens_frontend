import { useCallback, useEffect, useRef, useState } from 'react';
import { Menu, Trash2, Sparkles } from 'lucide-react';
import ChatMessage from './ChatMessage';
import ChatInput from './ChatInput';
import LoadingIndicator from './LoadingIndicator';
import WelcomeScreen from './WelcomeScreen';
import { sendChatMessage } from '../services/chatService';
import { getErrorMessage } from '../services/api';
import { useToast } from './Toast';

let msgId = 0;
const newId = () => `${Date.now()}-${++msgId}`;

export default function ChatWindow({ onOpenSidebar, onAddDocument, onAnswered }) {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const abortRef = useRef(null);
  const scrollRef = useRef(null);
  const inputRef = useRef(null);
  const toast = useToast();

  // Auto-scroll to newest message
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
  }, [messages, loading]);

  useEffect(() => () => abortRef.current?.abort(), []);

  const ask = useCallback(
    async (question) => {
      if (loading) return;
      const ctrl = new AbortController();
      abortRef.current = ctrl;
      setLoading(true);
      try {
        const { answer, sources } = await sendChatMessage(question, { signal: ctrl.signal });
        setMessages((m) => [...m, { id: newId(), role: 'ai', content: answer, sources, timestamp: new Date() }]);
        onAnswered?.();
      } catch (err) {
        if (err?.code === 'ERR_CANCELED') {
          toast.info('Request stopped');
        } else {
          setMessages((m) => [
            ...m,
            { id: newId(), role: 'ai', error: true, retryOf: question, content: getErrorMessage(err), timestamp: new Date() },
          ]);
        }
      } finally {
        if (abortRef.current === ctrl) abortRef.current = null;
        setLoading(false);
        inputRef.current?.focus();
      }
    },
    [loading, onAnswered, toast]
  );

  const send = useCallback(
    (text) => {
      if (loading) return;
      setMessages((m) => [...m, { id: newId(), role: 'user', content: text, timestamp: new Date() }]);
      ask(text);
    },
    [ask, loading]
  );

  const retry = useCallback(
    (msg) => {
      setMessages((m) => m.filter((x) => x.id !== msg.id));
      ask(msg.retryOf);
    },
    [ask]
  );

  const clear = () => {
    abortRef.current?.abort();
    setMessages([]);
    toast.success('Conversation cleared');
  };

  const empty = messages.length === 0;

  return (
    <section className="chat">
      <header className="chat__header">
        <button className="icon-btn chat__menu" onClick={onOpenSidebar} aria-label="Open sidebar">
          <Menu size={20} />
        </button>
        <div className="chat__title">
          <span className="chat__title-icon"><Sparkles size={16} /></span>
          <div>
            <h2>Knowledge Chat</h2>
            <p>{loading ? 'Thinking…' : 'Answers grounded in your indexed documents'}</p>
          </div>
        </div>
        <button className="btn btn--ghost btn--sm chat__clear" onClick={clear} disabled={empty && !loading} title="Clear conversation">
          <Trash2 size={15} />
          <span>Clear chat</span>
        </button>
      </header>

      <div className="chat__scroll" ref={scrollRef}>
        <div className="chat__inner">
          {empty && !loading ? (
            <WelcomeScreen onPick={send} disabled={loading} />
          ) : (
            <div className="messages">
              {messages.map((m) => (
                <ChatMessage key={m.id} message={m} onRetry={m.error && !loading ? () => retry(m) : undefined} />
              ))}
              {loading && <LoadingIndicator />}
            </div>
          )}
        </div>
      </div>

      <ChatInput
        ref={inputRef}
        onSend={send}
        loading={loading}
        onStop={() => abortRef.current?.abort()}
        onAttach={onAddDocument}
      />
    </section>
  );
}
