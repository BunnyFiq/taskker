import { useState } from "react";
import { Trash2, Pencil, Check, X } from "lucide-react";

export default function TaskItem({ task, onToggle, onDelete, onEdit }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(task.title);

  function startEdit() {
    setDraft(task.title);
    setEditing(true);
  }

  function saveEdit() {
    if (draft.trim() && draft.trim() !== task.title) {
      onEdit(task.id, draft.trim());
    }
    setEditing(false);
  }

  if (editing) {
    return (
      <div className="task-item">
        <input
          type="text"
          className="task-edit-input"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") saveEdit();
            if (e.key === "Escape") setEditing(false);
          }}
          autoFocus
        />
        <button className="icon-btn" onClick={saveEdit} aria-label="Save">
          <Check size={16} />
        </button>
        <button className="icon-btn" onClick={() => setEditing(false)} aria-label="Cancel">
          <X size={16} />
        </button>
      </div>
    );
  }

  return (
    <div className="task-item">
      <input type="checkbox" checked={task.completed} onChange={() => onToggle(task.id)} />
      <span className={task.completed ? "task-title completed" : "task-title"}>{task.title}</span>
      <button className="icon-btn" onClick={startEdit} aria-label="Edit task">
        <Pencil size={16} />
      </button>
      <button className="icon-btn delete-btn" onClick={() => onDelete(task.id)} aria-label="Delete task">
        <Trash2 size={16} />
      </button>
    </div>
  );
}