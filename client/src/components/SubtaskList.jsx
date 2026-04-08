import { useState } from 'react';

export default function SubtaskList({ subtasks = [], onAdd, onUpdate, onDelete }) {
  const [newTitle, setNewTitle] = useState('');
  const completed = subtasks.filter(s => s.completed).length;

  function handleAdd(e) {
    e.preventDefault();
    if (!newTitle.trim()) return;
    onAdd({ title: newTitle.trim() });
    setNewTitle('');
  }

  return (
    <div className="subtask-list">
      {subtasks.length > 0 && (
        <div className="subtask-progress-text">
          {completed} of {subtasks.length} complete
        </div>
      )}
      {subtasks.length > 0 && (
        <div className="subtask-progress-bar">
          <div
            className="subtask-progress-fill"
            style={{ width: `${subtasks.length > 0 ? (completed / subtasks.length) * 100 : 0}%` }}
          />
        </div>
      )}
      <div className="subtask-items">
        {subtasks.map(sub => (
          <div key={sub.id} className="subtask-item">
            <input
              type="checkbox"
              checked={sub.completed}
              onChange={() => onUpdate(sub.id, { completed: !sub.completed })}
            />
            <span className={`subtask-title ${sub.completed ? 'subtask-title--done' : ''}`}>
              {sub.title}
            </span>
            <button
              className="subtask-delete"
              onClick={() => onDelete(sub.id)}
              title="Remove"
            >{'\u2715'}</button>
          </div>
        ))}
      </div>
      <form className="subtask-add" onSubmit={handleAdd}>
        <input
          className="subtask-add-input"
          value={newTitle}
          onChange={e => setNewTitle(e.target.value)}
          placeholder="Add an item"
        />
      </form>
    </div>
  );
}
