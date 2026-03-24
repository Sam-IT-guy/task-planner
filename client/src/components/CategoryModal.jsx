import { useState } from 'react';

export default function CategoryModal({ categories, onCreate, onUpdate, onDelete, onClose }) {
  const [newName, setNewName] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');

  function handleCreate(e) {
    e.preventDefault();
    if (!newName.trim()) return;
    onCreate(newName.trim());
    setNewName('');
  }

  function startEdit(cat) {
    setEditingId(cat.id);
    setEditName(cat.name);
  }

  function handleSaveEdit() {
    if (!editName.trim()) return;
    onUpdate(editingId, editName.trim());
    setEditingId(null);
  }

  function handleDelete(id) {
    if (confirm('Delete this category? It will be removed from all tasks.')) {
      onDelete(id);
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">Manage Categories</h2>
          <button className="icon-btn" onClick={onClose}>✕</button>
        </div>

        <div className="modal-body">
          <form className="category-form" onSubmit={handleCreate}>
            <input
              className="detail-input"
              value={newName}
              onChange={e => setNewName(e.target.value)}
              placeholder="New category name..."
            />
            <button type="submit" className="btn btn-primary" disabled={!newName.trim()}>Add</button>
          </form>

          <div className="category-list">
            {categories.length === 0 && (
              <p className="detail-empty">No categories yet. Add one above.</p>
            )}
            {categories.map(cat => (
              <div key={cat.id} className="category-item">
                {editingId === cat.id ? (
                  <>
                    <input
                      className="detail-input category-edit-input"
                      value={editName}
                      onChange={e => setEditName(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && handleSaveEdit()}
                      autoFocus
                    />
                    <button className="btn btn-primary btn-sm" onClick={handleSaveEdit}>Save</button>
                    <button className="btn btn-sm" onClick={() => setEditingId(null)}>Cancel</button>
                  </>
                ) : (
                  <>
                    <span className="category-name">{cat.name}</span>
                    <button className="btn btn-sm" onClick={() => startEdit(cat)}>Rename</button>
                    <button className="btn btn-sm btn-danger-text" onClick={() => handleDelete(cat.id)}>Delete</button>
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
