import AiAvatar from './AiAvatar';

/** "AI is thinking" bubble shown while waiting for the backend. */
export default function LoadingIndicator({ label = 'Searching knowledge base' }) {
  return (
    <div className="msg msg--ai msg--loading" role="status" aria-label={label}>
      <AiAvatar size="sm" pulse />
      <div className="msg__bubble msg__bubble--ai typing">
        <span className="typing__dots">
          <i />
          <i />
          <i />
        </span>
        <span className="typing__label">{label}…</span>
      </div>
    </div>
  );
}
