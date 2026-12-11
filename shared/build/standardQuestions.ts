import type { EditableQuestion } from '../briefModel';

// Fallbacks used only to reach the minimum question count; they apply to almost any project.
export const STANDARD_QUESTIONS: EditableQuestion[] = [
  {
    id: 'q-std-budget',
    priority: 'high',
    question: 'What budget do you have in mind for this project?',
    why: 'The budget decides what can be built.',
    source: 'client',
  },
  {
    id: 'q-std-deadline',
    priority: 'high',
    question: 'Is there a date this needs to be ready by?',
    why: 'A deadline shapes the plan and the price.',
    source: 'client',
  },
  {
    id: 'q-std-content',
    priority: 'medium',
    question: 'Who will provide the text, photos and other content?',
    why: 'Content is often the slowest part to arrive.',
    source: 'client',
  },
  {
    id: 'q-std-approval',
    priority: 'medium',
    question: 'Who gives the final approval on your side?',
    why: 'Knowing the decision maker avoids late changes.',
    source: 'client',
  },
  {
    id: 'q-std-examples',
    priority: 'low',
    question: 'Are there any examples you like that I can look at?',
    why: 'Examples make style preferences concrete.',
    source: 'client',
  },
  {
    id: 'q-std-after',
    priority: 'low',
    question: 'Who will look after it once it is finished?',
    why: 'This affects hosting, updates and handover.',
    source: 'client',
  },
];
