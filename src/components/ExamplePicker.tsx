import { EXAMPLES } from '../examples';
import type { AnalyzeResult } from '../../shared/types';
import { ArrowRightIcon } from './icons';

interface ExamplePickerProps {
  onPick: (original: string, result: AnalyzeResult) => void;
  disabled?: boolean;
}

export function ExamplePicker({ onPick, disabled = false }: ExamplePickerProps) {
  return (
    <section className="section" aria-labelledby="examples-heading">
      <h2 id="examples-heading">No client message to hand? Try an example</h2>
      <p className="section-lede">
        These open instantly from saved results. Nothing is sent anywhere.
      </p>
      <ul className="example-list">
        {EXAMPLES.map((ex, i) => (
          <li key={ex.id}>
            <button
              type="button"
              className="example-card"
              onClick={() => onPick(ex.text, ex.result)}
              disabled={disabled}
            >
              <span className="example-num" aria-hidden="true">
                {String(i + 1).padStart(2, '0')}
              </span>
              <span className="example-body">
                <span className="example-label">{ex.label}</span>
                <span className="example-desc">{ex.description}</span>
                <span className="text-link example-cta">
                  Try this <ArrowRightIcon />
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
