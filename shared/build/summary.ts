import type { AnalyzeResult } from '../types';

const EMPTY_SUMMARY =
  'There is not enough confirmed detail yet to summarise this request. The questions below will help fill the gaps.';

function tidy(text: string): string {
  const t = text.trim().replace(/[.;,]+$/, '');
  // Keep acronyms and proper nouns (second letter also capital) as written.
  const first = t.split(/\s/)[0] ?? '';
  return /^[A-Z][^A-Z]*$/.test(first) ? t.charAt(0).toLowerCase() + t.slice(1) : t;
}

function joinList(parts: string[]): string {
  if (parts.length <= 1) return parts[0] ?? '';
  return `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1] ?? ''}`;
}

export function buildSummary(result: AnalyzeResult): string {
  const confirmed = (category: string): string[] =>
    result.items
      .filter((i) => i.status === 'confirmed' && i.category === category)
      .map((i) => tidy(i.text));
  const deliverables = confirmed('deliverables').slice(0, 2);
  const features = confirmed('features').slice(0, 3);
  const dates = confirmed('dates').slice(0, 1);
  if (deliverables.length + features.length + dates.length === 0) return EMPTY_SUMMARY;

  let sentence = 'The client wants ';
  if (deliverables.length > 0) {
    sentence += joinList(deliverables);
    if (features.length > 0) sentence += ` with ${joinList(features)}`;
  } else if (features.length > 0) {
    sentence += joinList(features);
  } else {
    sentence = 'The client has given a timeline';
  }
  if (dates.length > 0) sentence += `, ${dates[0] ?? ''}`;
  return `${sentence}.`;
}
