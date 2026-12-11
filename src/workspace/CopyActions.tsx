import { useEffect, useRef, useState } from 'react';
import type { WorkspaceState } from '../../shared/briefModel';
import { formatCopyAll } from '../../shared/format/formatCopyAll';
import { formatMarkdown } from '../../shared/format/formatMarkdown';
import { formatQuestionsOnly } from '../../shared/format/formatQuestionsOnly';
import { CopyIcon, UndoIcon } from '../components/icons';

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // fall through to the textarea fallback
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-1000px';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

function fileName(title: string): string {
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 50);
  return `${slug || 'brief'}.md`;
}

interface CopyActionsProps {
  state: WorkspaceState;
  canUndo: boolean;
  onUndo: () => void;
}

export function CopyActions({ state, canUndo, onUndo }: CopyActionsProps) {
  const [status, setStatus] = useState('');
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const announce = (message: string) => {
    setStatus(message);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setStatus(''), 2500);
  };

  const copy = async (text: string, what: string) => {
    const ok = await copyText(text);
    announce(ok ? `Copied ${what}` : 'Could not copy. Select the text and copy it by hand.');
  };

  const download = () => {
    try {
      const md = formatMarkdown(state.brief, state.checklist, state.questions);
      const url = URL.createObjectURL(new Blob([md], { type: 'text/markdown;charset=utf-8' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName(state.brief.title.text);
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      announce('Markdown file downloaded');
    } catch {
      announce('Could not create the download.');
    }
  };

  return (
    <div className="ws-actions">
      <button
        type="button"
        className="btn btn-primary"
        onClick={() =>
          void copy(
            formatCopyAll(state.brief, state.checklist, state.questions),
            'brief, checklist and questions',
          )
        }
      >
        <CopyIcon /> Copy all
      </button>
      <button
        type="button"
        className="btn btn-secondary"
        onClick={() => void copy(formatQuestionsOnly(state.questions), 'questions')}
      >
        <CopyIcon /> Copy questions only
      </button>
      <button type="button" className="btn btn-secondary" onClick={download}>
        Download Markdown
      </button>
      <button type="button" className="btn btn-secondary" onClick={() => window.print()}>
        Print / Save as PDF
      </button>
      <button
        type="button"
        className="btn btn-secondary ws-undo"
        onClick={onUndo}
        disabled={!canUndo}
      >
        <UndoIcon /> Undo last change
      </button>
      <span className="ws-copy-status" role="status" aria-live="polite">
        {status}
      </span>
    </div>
  );
}
