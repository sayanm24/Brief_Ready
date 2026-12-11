import { useEffect, useMemo, useRef, type KeyboardEvent } from 'react';
import type { ReviewItem } from '../../shared/types';

interface Span {
  start: number;
  end: number;
  itemId: string;
}

interface Segment {
  start: number;
  end: number;
  /** Items whose quotes cover this segment, most specific (shortest quote) first. */
  itemIds: string[];
}

/** Splits the original into flat segments so overlapping quotes never need nested marks. */
function buildSegments(original: string, items: ReviewItem[]): Segment[] {
  const len = original.length;
  const spans: Span[] = [];
  for (const item of items) {
    for (const q of item.quotes) {
      const start = Math.max(0, Math.min(q.start, len));
      const end = Math.max(0, Math.min(q.end, len));
      if (end > start) spans.push({ start, end, itemId: item.id });
    }
  }
  const cuts = new Set<number>([0, len]);
  for (const s of spans) {
    cuts.add(s.start);
    cuts.add(s.end);
  }
  const points = [...cuts].sort((a, b) => a - b);
  const segments: Segment[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i];
    const b = points[i + 1];
    if (a === undefined || b === undefined || b <= a) continue;
    const covering = spans
      .filter((s) => s.start <= a && s.end >= b)
      .sort((x, y) => x.end - x.start - (y.end - y.start));
    const itemIds = [...new Set(covering.map((s) => s.itemId))];
    const prev = segments[segments.length - 1];
    // Merge neighbouring plain segments.
    if (itemIds.length === 0 && prev && prev.itemIds.length === 0) prev.end = b;
    else segments.push({ start: a, end: b, itemIds });
  }
  return segments;
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true
  );
}

interface RequestPanelProps {
  original: string;
  items: ReviewItem[];
  selectedId: string | null;
  /** Changes every time the selection should be scrolled to and pulsed. */
  pulseNonce: number;
  onSelectItem: (id: string) => void;
  itemLabel: (id: string) => string;
}

export function RequestPanel({
  original,
  items,
  selectedId,
  pulseNonce,
  onSelectItem,
  itemLabel,
}: RequestPanelProps) {
  const segments = useMemo(() => buildSegments(original, items), [original, items]);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = scrollRef.current;
    if (!container || !selectedId || pulseNonce === 0) return;
    const marks = [...container.querySelectorAll<HTMLElement>('mark[data-items]')].filter((m) =>
      (m.dataset.items ?? '').split(' ').includes(selectedId),
    );
    const first = marks[0];
    if (!first) return;
    const behavior: ScrollBehavior = prefersReducedMotion() ? 'auto' : 'smooth';
    if (container.scrollHeight > container.clientHeight + 4) {
      const top = first.offsetTop - container.clientHeight / 3;
      container.scrollTo({ top: Math.max(0, top), behavior });
    } else {
      first.scrollIntoView({ block: 'center', behavior });
    }
    for (const m of marks) {
      m.classList.remove('pulse');
      void m.offsetWidth; // restart the animation
      m.classList.add('pulse');
    }
  }, [selectedId, pulseNonce]);

  // Repeated activation on overlapping quotes cycles through every point that covers the text.
  const activateMark = (itemIds: string[]) => {
    const first = itemIds[0];
    if (first === undefined) return;
    const current = selectedId === null ? -1 : itemIds.indexOf(selectedId);
    onSelectItem(current < 0 ? first : (itemIds[(current + 1) % itemIds.length] ?? first));
  };

  const onMarkKey = (e: KeyboardEvent, itemIds: string[]) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      activateMark(itemIds);
    }
  };

  return (
    <section className="ws-request card" aria-labelledby="ws-request-heading">
      <div className="ws-panel-head">
        <h2 id="ws-request-heading" className="ws-panel-title">
          Client's request
        </h2>
        <p className="ws-hint">Click a highlight to see its point</p>
      </div>
      <div className="ws-request-scroll" ref={scrollRef}>
        <p className="client-words ws-request-text">
          {segments.map((seg) => {
            const text = original.slice(seg.start, seg.end);
            const primary = seg.itemIds[0];
            if (primary === undefined) return <span key={seg.start}>{text}</span>;
            const active = selectedId !== null && seg.itemIds.includes(selectedId);
            return (
              <mark
                key={seg.start}
                className={`quote-highlight${active ? ' is-active' : ''}`}
                data-items={seg.itemIds.join(' ')}
                role="button"
                tabIndex={0}
                aria-label={`${text} (show point: ${itemLabel(primary)})`}
                onClick={() => activateMark(seg.itemIds)}
                onKeyDown={(e) => onMarkKey(e, seg.itemIds)}
              >
                {text}
              </mark>
            );
          })}
        </p>
      </div>
    </section>
  );
}
