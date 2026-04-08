import { useState } from 'react';
import { DEFAULT_LABEL_COLORS } from '../constants';

export default function LabelManager({ labels, onCreate, onUpdate, onDelete, onClose }) {
  const [newName, setNewName] = useState('');
  const [newColor, setNewColor] = useState(DEFAULT_LABEL_COLORS[0]);
  const [editId, setEditId] = useState(null);
  const [editName, setEditName] = useState('');
  const [editColor, setEditColor] = useState('');

  function handleCreate(e) {
    e.preventDefault();
    if (!newName.trim()) return;
    onCreate({ name: newName.trim(), color: newColor });
    setNewName('');
    setNewColor(DEFAULT_LABEL_COLORS[0]);
  }

  function startEdit(label) {
    setEditId(label.id);
    setEditName(label.name);
    setEditColor(label.color);
  }

  function handleSaveEdit() {
    if (!editName.trim()) return;
    onUpdate(editId, { name: editName.trim(), color: editColor });
    setEditId(null);
  }

  function handleDelete(id) {
    if (confirm('Delete this label?')) onDelete(id);
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">Manage Labels</h2>
          <button className="icon-btn" onClick={onClose}>{'\u2715'}</button>
        </div>
        <div className="modal-body">
          <form className="label-form" onSubmit={handleCreate}>
            <input
              className="detail-input"
              value={newName}
              onChange={e => setNewName(e.target.value)}
              placeholder="Label name"
              style={{ flex: 1 }}
            />
            <div className="color-picker-inline">
              {DEFAULT_LABEL_COLORS.slice(0, 6).map(c => (
                <button
                  key={c}
                  type="button"
                  className={`color-swatch-sm ${newColor === c ? 'color-swatch-sm--active' : ''}`}
                  style={{ background: c }}
                  onClick={() => setNewColor(c)}
                />
              ))}
            </div>
            <button type="submit" className="btn btn-primary btn-sm" disabled={!newName.trim()}>Add</button>
          </form>

          <div className="category-list">
            {labels.map(label => (
              <div key={label.id} className="category-item">
                {editId === label.id ? (
                  <>
                    <span className="color-swatch-sm" style={{ background: editColor, flexShrink: 0 }} />
                    <input
                      className="detail-input category-edit-input"
                      value={editName}
                      onChange={e => setEditName(e.target.value)}
                    />
                    <button className="btn btn-sm btn-primary" onClick={handleSaveEdit}>Save</button>
                    <button className="btn btn-sm" onClick={() => setEditId(null)}>Cancel</button>
                  </>
                ) : (
                  <>
                    <span className="color-swatch-sm" style={{ background: label.color, flexShrink: 0 }} />
                    <span className="category-name">{label.name}</span>
                    <button className="btn btn-sm" onClick={() => startEdit(label)}>Edit</button>
                    <button className="btn-danger-text btn-sm btn" onClick={() => handleDelete(label.id)}>Delete</button>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
