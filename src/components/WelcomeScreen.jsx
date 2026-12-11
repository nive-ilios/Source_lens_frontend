import { BookOpenText, FileSearch, Workflow, Search, ArrowUpRight, ShieldCheck, Zap, Quote } from 'lucide-react';
import AiAvatar from './AiAvatar';

const SUGGESTIONS = [
  { Icon: BookOpenText, title: 'Explore the knowledge base', prompt: 'What information is available in the knowledge base?' },
  { Icon: FileSearch, title: 'Summarize a document', prompt: 'Summarize a document.' },
  { Icon: Workflow, title: 'Explain a process', prompt: 'Explain a process using the available documentation.' },
  { Icon: Search, title: 'Find a topic', prompt: 'Find information about a specific topic.' },
];

export default function WelcomeScreen({ onPick, disabled }) {
  return (
    <div className="welcome">
      <div className="welcome__hero">
        <AiAvatar size="lg" />
        <h1 className="welcome__title">
          Welcome to your <span className="gradient-text">AI Knowledge Assistant</span>
        </h1>
        <p className="welcome__subtitle">
          Ask anything about your organization's knowledge base. I'll search your indexed documents and provide
          relevant answers with source references.
        </p>
        <div className="welcome__chips">
          <span className="chip"><Zap size={13} /> Instant answers</span>
          <span className="chip"><Quote size={13} /> Source references</span>
          <span className="chip"><ShieldCheck size={13} /> Your documents only</span>
        </div>
      </div>

      <div className="suggestions">
        <p className="suggestions__label">Try asking</p>
        <div className="suggestions__grid">
          {SUGGESTIONS.map(({ Icon, title, prompt }, i) => (
            <button
              key={title}
              className="suggestion-card"
              onClick={() => onPick(prompt)}
              disabled={disabled}
              style={{ animationDelay: `${200 + i * 80}ms` }}
            >
              <span className="suggestion-card__icon"><Icon size={18} /></span>
              <span className="suggestion-card__text">
                <strong>{title}</strong>
                <span>{prompt}</span>
              </span>
              <ArrowUpRight size={16} className="suggestion-card__arrow" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
