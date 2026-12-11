import type { EditableQuestion } from '../briefModel';

export function formatQuestionsOnly(questions: EditableQuestion[]): string {
  const lines = questions.map(
    (q, i) => `${i + 1}. ${q.question}${q.source === 'edited' ? ' (edited by you)' : ''}`,
  );
  return ['Hi! A few quick questions before we start:', '', ...lines].join('\n');
}
