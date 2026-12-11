import type { ChecklistEntry } from '../../shared/briefModel';
import type { WorkspaceAction } from '../state/workspaceReducer';
import { newId } from '../state/useWorkspace';
import { AddForm, EditableText, EditedTag, RowControls } from './EditableText';

interface ChecklistProps {
  checklist: ChecklistEntry[];
  dispatch: (action: WorkspaceAction) => void;
}

export function Checklist({ checklist, dispatch }: ChecklistProps) {
  const done = checklist.filter((c) => c.done).length;
  return (
    <section className="ws-checklist" aria-labelledby="ws-checklist-heading">
      <h3 id="ws-checklist-heading" className="ws-section-title">
        Checklist <span className="ws-group-count">{`${done} of ${checklist.length} done`}</span>
      </h3>
      {checklist.length === 0 ? (
        <p className="ws-empty">No checklist items yet.</p>
      ) : (
        <ul className="ws-rows">
          {checklist.map((c, i) => {
            const short = c.text.length > 40 ? `${c.text.slice(0, 40)}…` : c.text;
            return (
              <li key={c.id} className={`ws-row ws-check${c.done ? ' is-done' : ''}`}>
                <input
                  type="checkbox"
                  className="ws-checkbox"
                  checked={c.done}
                  aria-label={`Done: ${short}`}
                  onChange={() => dispatch({ type: 'toggleCheck', id: c.id })}
                />
                <EditableText
                  value={c.text}
                  label={`checklist item: ${short}`}
                  onSave={(text) => dispatch({ type: 'editCheck', id: c.id, text })}
                >
                  {c.source === 'edited' && <EditedTag />}
                </EditableText>
                <RowControls
                  label={short}
                  index={i}
                  count={checklist.length}
                  onMove={(dir) => dispatch({ type: 'moveCheck', id: c.id, dir })}
                  onDelete={() => dispatch({ type: 'deleteCheck', id: c.id })}
                />
              </li>
            );
          })}
        </ul>
      )}
      <AddForm
        label="Add checklist item"
        placeholder="Add a checklist item"
        onAdd={(text) => dispatch({ type: 'addCheck', id: newId(), text })}
      />
    </section>
  );
}
