const COLORS = { high: '#E74C3C', medium: '#F39C12', low: '#3498DB' };
const LABELS = { high: 'High', medium: 'Medium', low: 'Low' };

export default function PriorityBadge({ priority, showLabel = false }) {
  if (!priority) return null;
  return (
    <span className="priority-badge" title={LABELS[priority]}>
      <span className="priority-dot" style={{ background: COLORS[priority] }} />
      {showLabel && <span className="priority-label">{LABELS[priority]}</span>}
    </span>
  );
}
