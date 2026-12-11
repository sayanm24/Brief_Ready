import type { Priority } from './categories';

export type EntrySource = 'client' | 'edited';

export interface BriefEntry {
  id: string;
  text: string;
  source: EntrySource;
  itemId?: string;
  // Set when the entry is a "To be confirmed" placeholder; points at the question that resolves it.
  tbc?: string;
}

export type BriefSectionId =
  'deliverables' | 'features' | 'constraints' | 'timeline' | 'responsibilities';

export interface BriefSection {
  id: BriefSectionId;
  label: string;
  entries: BriefEntry[];
}

export interface Brief {
  title: BriefEntry;
  summary: BriefEntry;
  sections: BriefSection[];
}

export interface ChecklistEntry {
  id: string;
  text: string;
  done: boolean;
  source: EntrySource;
}

export interface EditableQuestion {
  id: string;
  itemId?: string;
  priority: Priority;
  question: string;
  why: string;
  source: EntrySource;
}

export interface Readiness {
  confirmed: number;
  total: number;
}

export interface WorkspaceState {
  brief: Brief;
  checklist: ChecklistEntry[];
  questions: EditableQuestion[];
}
