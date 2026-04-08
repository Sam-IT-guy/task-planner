export default function DueDateBadge({ dueDate }) {
  if (!dueDate) return null;

  const due = new Date(dueDate);
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  due.setHours(0, 0, 0, 0);
  const diff = due - now;
  const days = Math.round(diff / 86400000);

  let className = 'due-date-badge';
  if (days < 0) className += ' due-date-badge--overdue';
  else if (days === 0) className += ' due-date-badge--today';
  else if (days <= 3) className += ' due-date-badge--soon';

  const formatted = due.toLocaleDateString('en-US', { month: 'numeric', day: 'numeric' });

  return (
    <span className={className} title={due.toLocaleDateString()}>
      {'\uD83D\uDCC5'} {formatted}
    </span>
  );
}
