import type {
  Brief,
  BriefEntry,
  BriefSectionId,
  ChecklistEntry,
  EditableQuestion,
  WorkspaceState,
} from '../../shared/briefModel';
import type { Priority } from '../../shared/categories';

export type MoveDirection = -1 | 1;

export type WorkspaceAction =
  | { type: 'editTitle'; text: string }
  | { type: 'editSummary'; text: string }
  | { type: 'editEntry'; section: BriefSectionId; id: string; text: string }
  | { type: 'addEntry'; section: BriefSectionId; id: string; text: string }
  | { type: 'deleteEntry'; section: BriefSectionId; id: string }
  | { type: 'moveEntry'; section: BriefSectionId; id: string; dir: MoveDirection }
  | { type: 'editCheck'; id: string; text: string }
  | { type: 'addCheck'; id: string; text: string }
  | { type: 'deleteCheck'; id: string }
  | { type: 'moveCheck'; id: string; dir: MoveDirection }
  | { type: 'toggleCheck'; id: string }
  | { type: 'editQuestion'; id: string; question: string; why: string }
  | { type: 'addQuestion'; id: string; question: string; priority: Priority }
  | { type: 'deleteQuestion'; id: string }
  | { type: 'moveQuestion'; id: string; dir: MoveDirection }
  | { type: 'undo' }
  | { type: 'reset'; state: WorkspaceState };

export interface ReducerState {
  current: WorkspaceState;
  // Single-step undo: snapshot taken before the last change.
  previous: WorkspaceState | null;
}

function move<T extends { id: string }>(list: T[], id: string, dir: MoveDirection): T[] {
  const index = list.findIndex((x) => x.id === id);
  const target = index + dir;
  if (index < 0 || target < 0 || target >= list.length) return list;
  const next = list.slice();
  const a = next[index];
  const b = next[target];
  if (a === undefined || b === undefined) return list;
  next[index] = b;
  next[target] = a;
  return next;
}

function editedEntry(entry: BriefEntry, text: string): BriefEntry {
  // An edited "To be confirmed" placeholder is now the user's own text, not a pending question.
  return { id: entry.id, text, source: 'edited', itemId: entry.itemId };
}

function mapSection(
  brief: Brief,
  section: BriefSectionId,
  fn: (entries: BriefEntry[]) => BriefEntry[],
): Brief {
  return {
    ...brief,
    sections: brief.sections.map((s) => (s.id === section ? { ...s, entries: fn(s.entries) } : s)),
  };
}

function apply(state: WorkspaceState, action: WorkspaceAction): WorkspaceState {
  const { brief, checklist, questions } = state;
  switch (action.type) {
    case 'editTitle':
      if (action.text === brief.title.text) return state;
      return { ...state, brief: { ...brief, title: editedEntry(brief.title, action.text) } };
    case 'editSummary':
      if (action.text === brief.summary.text) return state;
      return { ...state, brief: { ...brief, summary: editedEntry(brief.summary, action.text) } };
    case 'editEntry':
      return {
        ...state,
        brief: mapSection(brief, action.section, (entries) =>
          entries.map((e) =>
            e.id === action.id && e.text !== action.text ? editedEntry(e, action.text) : e,
          ),
        ),
      };
    case 'addEntry':
      return {
        ...state,
        brief: mapSection(brief, action.section, (entries) => [
          ...entries,
          { id: action.id, text: action.text, source: 'edited' },
        ]),
      };
    case 'deleteEntry':
      return {
        ...state,
        brief: mapSection(brief, action.section, (entries) =>
          entries.filter((e) => e.id !== action.id),
        ),
      };
    case 'moveEntry':
      return {
        ...state,
        brief: mapSection(brief, action.section, (entries) => move(entries, action.id, action.dir)),
      };
    case 'editCheck':
      return {
        ...state,
        checklist: checklist.map((c) =>
          c.id === action.id && c.text !== action.text
            ? { ...c, text: action.text, source: 'edited' }
            : c,
        ),
      };
    case 'addCheck': {
      const entry: ChecklistEntry = {
        id: action.id,
        text: action.text,
        done: false,
        source: 'edited',
      };
      return { ...state, checklist: [...checklist, entry] };
    }
    case 'deleteCheck':
      return { ...state, checklist: checklist.filter((c) => c.id !== action.id) };
    case 'moveCheck':
      return { ...state, checklist: move(checklist, action.id, action.dir) };
    case 'toggleCheck':
      return {
        ...state,
        checklist: checklist.map((c) => (c.id === action.id ? { ...c, done: !c.done } : c)),
      };
    case 'editQuestion':
      return {
        ...state,
        questions: questions.map((q) =>
          q.id === action.id && (q.question !== action.question || q.why !== action.why)
            ? { ...q, question: action.question, why: action.why, source: 'edited' }
            : q,
        ),
      };
    case 'addQuestion': {
      const q: EditableQuestion = {
        id: action.id,
        priority: action.priority,
        question: action.question,
        why: '',
        source: 'edited',
      };
      return { ...state, questions: [...questions, q] };
    }
    case 'deleteQuestion':
      return { ...state, questions: questions.filter((q) => q.id !== action.id) };
    case 'moveQuestion':
      return { ...state, questions: move(questions, action.id, action.dir) };
    case 'undo':
    case 'reset':
      return state;
  }
}

export function workspaceReducer(state: ReducerState, action: WorkspaceAction): ReducerState {
  if (action.type === 'undo') {
    return state.previous ? { current: state.previous, previous: null } : state;
  }
  if (action.type === 'reset') {
    return { current: action.state, previous: null };
  }
  const next = apply(state.current, action);
  if (next === state.current) return state;
  return { current: next, previous: state.current };
}
