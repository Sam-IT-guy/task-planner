function fmt(d) {
  return d.toLocaleDateString('en-US', { month: 'numeric', day: 'numeric' });
}

export default function DueDateBadge({ startDate, dueDate }) {
  if (!dueDate && !startDate) return null;

  const now = new Date();
  now.setHours(0, 0, 0, 0);

  let className = 'due-date-badge';
  let text;
  let titleText;

  if (startDate && dueDate) {
    const s = new Date(startDate);
    const d = new Date(dueDate);
    s.setHours(0, 0, 0, 0);
    d.setHours(0, 0, 0, 0);
    const days = Math.round((d - now) / 86400000);
    if (days < 0) className += ' due-date-badge--overdue';
    else if (days === 0) className += ' due-date-badge--today';
    else if (days <= 3) className += ' due-date-badge--soon';
    text = `${fmt(s)} → ${fmt(d)}`;
    titleText = `${s.toLocaleDateString()} → ${d.toLocaleDateString()}`;
  } else {
    const d = new Date(dueDate || startDate);
    d.setHours(0, 0, 0, 0);
    const days = Math.round((d - now) / 86400000);
    if (dueDate) {
      if (days < 0) className += ' due-date-badge--overdue';
      else if (days === 0) className += ' due-date-badge--today';
      else if (days <= 3) className += ' due-date-badge--soon';
    }
    text = fmt(d);
    titleText = d.toLocaleDateString();
  }

  return (
    <span className={className} title={titleText}>
      {'📅'} {text}
    </span>
  );
}
