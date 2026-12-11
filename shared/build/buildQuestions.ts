import { IMPORTANT_CATEGORIES, MAX_QUESTIONS, MIN_QUESTIONS } from '../categories';
import type { Priority } from '../categories';
import type { EditableQuestion } from '../briefModel';
import type { AnalyzeResult } from '../types';
import { STANDARD_QUESTIONS } from './standardQuestions';

const ORDER: Record<Priority, number> = { high: 0, medium: 1, low: 2 };

function byPriority(list: EditableQuestion[]): EditableQuestion[] {
  return list
    .map((q, index) => ({ q, index }))
    .sort((a, b) => ORDER[a.q.priority] - ORDER[b.q.priority] || a.index - b.index)
    .map((x) => x.q);
}

// 5-7 questions, highest priority first; padded from standard questions when the request gave too few.
export function buildQuestions(result: AnalyzeResult): EditableQuestion[] {
  const own: EditableQuestion[] = result.questions.map((q) => ({ ...q, source: 'client' }));
  // Every unclear or missing item shown in the brief needs a question for its "To be confirmed" entry to point at.
  for (const item of result.items) {
    if (item.status === 'confirmed' || own.some((q) => q.itemId === item.id)) continue;
    own.push({
      id: `q-${item.id}`,
      itemId: item.id,
      priority: IMPORTANT_CATEGORIES.includes(item.category) ? 'high' : 'medium',
      question: `Could you clarify: ${item.text.replace(/[.?!]+$/, '')}?`,
      why: item.reason,
      source: 'client',
    });
  }
  // Questions behind a "To be confirmed" entry are kept first; the rest fill any remaining room.
  const unresolved = new Set(result.items.filter((i) => i.status !== 'confirmed').map((i) => i.id));
  const isLinked = (q: EditableQuestion): boolean =>
    q.itemId !== undefined && unresolved.has(q.itemId);
  const ranked = byPriority(own);
  const kept = new Set(
    [...ranked.filter(isLinked), ...ranked.filter((q) => !isLinked(q))].slice(0, MAX_QUESTIONS),
  );
  const sorted = ranked.filter((q) => kept.has(q));
  if (sorted.length >= MIN_QUESTIONS) return sorted;

  const have = new Set(sorted.map((q) => q.id));
  for (const std of STANDARD_QUESTIONS) {
    if (sorted.length >= MIN_QUESTIONS) break;
    if (!have.has(std.id)) sorted.push({ ...std });
  }
  return byPriority(sorted);
}
