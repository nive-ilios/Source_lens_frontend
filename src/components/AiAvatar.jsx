import { Sparkles } from 'lucide-react';

/** Animated AI assistant avatar. */
export default function AiAvatar({ size = 'md', pulse = false }) {
  return (
    <span className={`ai-avatar ai-avatar--${size} ${pulse ? 'is-pulsing' : ''}`} aria-hidden>
      <span className="ai-avatar__ring" />
      <span className="ai-avatar__core">
        <Sparkles size={size === 'lg' ? 34 : size === 'sm' ? 14 : 18} strokeWidth={2} />
      </span>
    </span>
  );
}
