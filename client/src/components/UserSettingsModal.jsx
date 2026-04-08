import { useState } from 'react';

const USER_COLORS = ['#C45D3E', '#3498DB', '#2ECC71', '#9B59B6', '#E67E22', '#1ABC9C', '#E91E63', '#607D8B'];

export default function UserSettingsModal({
  users,
  currentUserId,
  onCreate,
  onUpdate,
  onDelete,
  onSetCurrentUser,
  onClose,
}) {
  const [newName, setNewName] = useState('');
  const [newInitials, setNewInitials] = useState('');
  const [newColor, setNewColor] = useState(USER_COLORS[0]);
  const [editId, setEditId] = useState(null);
  const [editName, setEditName] = useState('');
  const [editInitials, setEditInitials] = useState('');

  function handleCreate(e) {
    e.preventDefault();
    if (!newName.trim()) return;
    const initials = newInitials.trim() || newName.trim().split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
    onCreate({ name: newName.trim(), initials, color: newColor });
    setNewName('');
    setNewInitials('');
  }

  function startEdit(user) {
    setEditId(user.id);
    setEditName(user.name);
    setEditInitials(user.initials);
  }

  function handleSaveEdit() {
    if (!editName.trim()) return;
    onUpdate(editId, { name: editName.trim(), initials: editInitials.trim() || editName.trim().slice(0, 2).toUpperCase() });
    setEditId(null);
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">Team Members</h2>
          <button className="icon-btn" onClick={onClose}>{'\u2715'}</button>
        </div>
        <div className="modal-body">
          <form className="label-form" onSubmit={handleCreate}>
            <input
              className="detail-input"
              value={newName}
              onChange={e => setNewName(e.target.value)}
              placeholder="Name"
              style={{ flex: 1 }}
            />
            <input
              className="detail-input"
              value={newInitials}
              onChange={e => setNewInitials(e.target.value)}
              placeholder="AB"
              style={{ width: 50 }}
              maxLength={3}
            />
            <div className="color-picker-inline">
              {USER_COLORS.slice(0, 4).map(c => (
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
            {users.map(user => (
              <div key={user.id} className="category-item">
                {editId === user.id ? (
                  <>
                    <span className="user-avatar-sm" style={{ background: user.color }}>{user.initials}</span>
                    <input className="detail-input category-edit-input" value={editName} onChange={e => setEditName(e.target.value)} />
                    <input className="detail-input" value={editInitials} onChange={e => setEditInitials(e.target.value)} style={{ width: 50 }} maxLength={3} />
                    <button className="btn btn-sm btn-primary" onClick={handleSaveEdit}>Save</button>
                    <button className="btn btn-sm" onClick={() => setEditId(null)}>Cancel</button>
                  </>
                ) : (
                  <>
                    <span className="user-avatar-sm" style={{ background: user.color }}>{user.initials}</span>
                    <span className="category-name">
                      {user.name}
                      {user.id === currentUserId && <span className="user-current-tag"> (You)</span>}
                    </span>
                    <button className="btn btn-sm" onClick={() => onSetCurrentUser(user.id)}>Set as me</button>
                    <button className="btn btn-sm" onClick={() => startEdit(user)}>Edit</button>
                    <button className="btn-danger-text btn-sm btn" onClick={() => { if (confirm('Delete this user?')) onDelete(user.id); }}>Delete</button>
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
