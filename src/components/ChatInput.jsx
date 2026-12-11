import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { ArrowUp, Square, Paperclip } from 'lucide-react';

const MAX_LEN = 4000;

/**
 * Multiline chat input.
 * Enter = send, Shift+Enter = new line. Auto-grows up to a max height.
 */
const ChatInput = forwardRef(function ChatInput({ onSend, onStop, loading, onAttach }, ref) {
  const [value, setValue] = useState('');
  const taRef = useRef(null);

  useImperativeHandle(ref, () => ({
    focus: () => taRef.current?.focus(),
    setValue: (v) => {
      setValue(v);
      requestAnimationFrame(() => taRef.current?.focus());
    },
  }));

  useEffect(() => {
    const ta = taRef.current;
    if (!ta) return;
    ta.style.height = 'auto';
    ta.style.height = `${Math.min(ta.scrollHeight, 200)}px`;
  }, [value]);

  const submit = () => {
    const text = value.trim();
    if (!text || loading) return;
    onSend(text);
    setValue('');
  };

  const onKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      submit();
    }
  };

  const canSend = value.trim().length > 0 && !loading;

  return (
    <div className="chat-input-wrap">
      <form
        className={`chat-input ${loading ? 'is-loading' : ''}`}
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        {onAttach && (
          <button type="button" className="chat-input__attach" onClick={onAttach} title="Add document" aria-label="Add document">
            <Paperclip size={18} />
          </button>
        )}
        <textarea
          ref={taRef}
          className="chat-input__field"
          placeholder="Ask anything about your knowledge base…"
          value={value}
          rows={1}
          maxLength={MAX_LEN}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={onKeyDown}
          aria-label="Message"
        />
        {loading ? (
          <button type="button" className="chat-input__send is-stop" onClick={onStop} title="Stop" aria-label="Stop waiting for response">
            <Square size={14} fill="currentColor" />
          </button>
        ) : (
          <button type="submit" className="chat-input__send" disabled={!canSend} title="Send (Enter)" aria-label="Send message">
            <ArrowUp size={18} strokeWidth={2.5} />
          </button>
        )}
      </form>
      <p className="chat-input__hint">
        <kbd>Enter</kbd> to send · <kbd>Shift</kbd> + <kbd>Enter</kbd> for a new line
        {value.length > MAX_LEN * 0.8 && (
          <span className="chat-input__count">
            {value.length}/{MAX_LEN}
          </span>
        )}
      </p>
    </div>
  );
});

export default ChatInput;
