import { useState } from 'react';
import { PLAN_TEMPLATES } from '../constants';

const PLAN_COLORS = [
  '#3498DB', '#2ECC71', '#E74C3C', '#9B59B6',
  '#E67E22', '#1ABC9C', '#E91E63', '#607D8B',
];

export default function PlanCreateModal({ onCreatePlan, onClose }) {
  const [name, setName] = useState('');
  const [color, setColor] = useState(PLAN_COLORS[0]);
  const [templateId, setTemplateId] = useState('basic');

  function handleSubmit(e) {
    e.preventDefault();
    if (!name.trim()) return;

    const template = PLAN_TEMPLATES[templateId];
    onCreatePlan({
      name: name.trim(),
      color,
      templateId,
      buckets: template.buckets,
    });
    onClose();
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">Create New Plan</h2>
          <button className="icon-btn" onClick={onClose}>{'\u2715'}</button>
        </div>
        <form className="modal-body" onSubmit={handleSubmit}>
          <label className="detail-label">Plan Name</label>
          <input
            className="detail-input"
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="e.g. Website Redesign"
            autoFocus
          />

          <label className="detail-label" style={{ marginTop: 12 }}>Color</label>
          <div className="color-picker">
            {PLAN_COLORS.map(c => (
              <button
                key={c}
                type="button"
                className={`color-swatch ${color === c ? 'color-swatch--active' : ''}`}
                style={{ background: c }}
                onClick={() => setColor(c)}
              />
            ))}
          </div>

          <label className="detail-label" style={{ marginTop: 12 }}>Template</label>
          <div className="template-list">
            {Object.entries(PLAN_TEMPLATES).map(([id, tmpl]) => (
              <button
                key={id}
                type="button"
                className={`template-card ${templateId === id ? 'template-card--active' : ''}`}
                onClick={() => setTemplateId(id)}
              >
                <span className="template-card-name">{tmpl.name}</span>
                <span className="template-card-buckets">{tmpl.buckets.join(' \u2192 ')}</span>
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 20 }}>
            <button type="button" className="btn" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={!name.trim()}>Create Plan</button>
          </div>
        </form>
      </div>
    </div>
  );
}
