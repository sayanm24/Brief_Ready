export type StepId = 'paste' | 'review' | 'edit' | 'ask';

const STEPS: { id: StepId; label: string }[] = [
  { id: 'paste', label: 'Paste' },
  { id: 'review', label: 'Review' },
  { id: 'edit', label: 'Edit' },
  { id: 'ask', label: 'Ask' },
];

interface HeaderProps {
  current: StepId;
  onHome?: () => void;
}

export function Header({ current, onHome }: HeaderProps) {
  return (
    <header className="app-header">
      <div className="container-wide app-header-inner">
        {onHome ? (
          <button
            type="button"
            className="wordmark"
            onClick={onHome}
            aria-label="BriefReady, start over"
          >
            Brief<span>Ready</span>
          </button>
        ) : (
          <span className="wordmark">
            Brief<span>Ready</span>
          </span>
        )}
        <nav aria-label="Progress">
          <ol className="steps">
            {STEPS.map((s) => (
              <li key={s.id} aria-current={s.id === current ? 'step' : undefined}>
                {s.label}
              </li>
            ))}
          </ol>
        </nav>
      </div>
    </header>
  );
}
