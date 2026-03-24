import { useState, useEffect } from 'react';

const STATUS_LABELS = {
  backlog: 'Backlog',
  planning: 'Planning',
  doing: 'Doing',
  done: 'Done'
};

export default function DetailPanel({ task, categories, onUpdate, onDelete, onClose }) {
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description || '');
  const [status, setStatus] = useState(task.status);
  const [selectedCategories, setSelectedCategories] = useState(task.categories || []);

  useEffect(() => {
    setTitle(task.title);
    setDescription(task.description || '');
    setStatus(task.status);
    setSelectedCategories(task.categories || []);
  }, [task]);

  function handleSave() {
    onUpdate(task.id, {
      title,
      description,
      status,
      categories: selectedCategories
    });
  }

  function handleCategoryToggle(catId) {
    setSelectedCategories(prev =>
      prev.includes(catId) ? prev.filter(id => id !== catId) : [...prev, catId]
    );
  }

  function handleDelete() {
    if (confirm('Delete this task?')) {
      onDelete(task.id);
    }
  }

  const hasChanges =
    title !== task.title ||
    description !== (task.description || '') ||
    status !== task.status ||
    JSON.stringify(selectedCategories.sort()) !== JSON.stringify((task.categories || []).sort());

  return (
    <div className="detail-overlay" onClick={onClose}>
      <div className="detail-panel" onClick={e => e.stopPropagation()}>
        <div className="detail-header">
          <h2 className="detail-heading">Task Details</h2>
          <button className="icon-btn" onClick={onClose}>✕</button>
        </div>

        <div className="detail-body">
          <label className="detail-label">Title</label>
          <input
            className="detail-input"
            value={title}
            onChange={e => setTitle(e.target.value)}
          />

          <label className="detail-label">Description</label>
          <textarea
            className="detail-textarea"
            value={description}
            onChange={e => setDescription(e.target.value)}
            rows={4}
            placeholder="Add a description..."
          />

          <label className="detail-label">Status</label>
          <select className="detail-select" value={status} onChange={e => setStatus(e.target.value)}>
            {Object.entries(STATUS_LABELS).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>

          <label className="detail-label">Categories</label>
          <div className="detail-categories">
            {categories.length === 0 && <span className="detail-empty">No categories yet</span>}
            {categories.map(cat => (
              <label key={cat.id} className="detail-category-item">
                <input
                  type="checkbox"
                  checked={selectedCategories.includes(cat.id)}
                  onChange={() => handleCategoryToggle(cat.id)}
                />
                {cat.name}
              </label>
            ))}
          </div>

          <div className="detail-meta">
            <span>Created: {new Date(task.createdAt).toLocaleDateString()}</span>
            <span>Updated: {new Date(task.updatedAt).toLocaleDateString()}</span>
          </div>
        </div>

        <div className="detail-footer">
          <button className="btn btn-danger" onClick={handleDelete}>Delete</button>
          <button className="btn btn-primary" onClick={handleSave} disabled={!hasChanges}>
            Save
          </button>
        </div>
      </div>
    </div>
  );
}
