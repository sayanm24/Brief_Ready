import type { Brief, ChecklistEntry, EditableQuestion, EntrySource } from '../briefModel';

const mark = (text: string, source: EntrySource): string =>
  source === 'edited' ? `${text} (edited by you)` : text;

// Plain text only so it pastes cleanly into WhatsApp or email: "- " bullets and [ ] / [x] boxes.
export function formatCopyAll(
  brief: Brief,
  checklist: ChecklistEntry[],
  questions: EditableQuestion[],
): string {
  const blocks: string[] = [
    mark(brief.title.text, brief.title.source),
    mark(brief.summary.text, brief.summary.source),
  ];
  for (const section of brief.sections) {
    if (section.entries.length === 0) continue;
    blocks.push(
      [section.label, ...section.entries.map((e) => `- ${mark(e.text, e.source)}`)].join('\n'),
    );
  }
  if (checklist.length > 0) {
    blocks.push(
      [
        'Checklist',
        ...checklist.map((c) => `${c.done ? '[x]' : '[ ]'} ${mark(c.text, c.source)}`),
      ].join('\n'),
    );
  }
  if (questions.length > 0) {
    blocks.push(
      [
        'Questions to ask',
        ...questions.map((q, i) => `${i + 1}. ${mark(q.question, q.source)}`),
      ].join('\n'),
    );
  }
  return blocks.join('\n\n');
}
