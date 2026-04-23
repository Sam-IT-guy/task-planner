import { forwardRef } from 'react';
import PriorityBadge from './PriorityBadge';
import DueDateBadge from './DueDateBadge';

const EnhancedTaskCard = forwardRef(function EnhancedTaskCard({
  task,
  labels = [],
  plans = [],
  users = [],
  showPlanBadge = false,
  onClick,
  style,
  ...props
}, ref) {
  const taskLabels = (task.labels || []).map(lid => labels.find(l => l.id === lid)).filter(Boolean);
  const plan = plans.find(p => p.id === task.planId);
  const assignee = users.find(u => u.id === task.assignee);
  const completedSubs = (task.subtasks || []).filter(s => s.completed).length;
  const totalSubs = (task.subtasks || []).length;

  return (
    <div
      ref={ref}
      className="task-card"
      onClick={onClick}
      style={style}
      {...props}
    >
      {taskLabels.length > 0 && (
        <div className="task-card-labels">
          {taskLabels.map(l => (
            <span key={l.id} className="task-card-label" style={{ background: l.color + '20', color: l.color }}>
              {l.name}
            </span>
          ))}
        </div>
      )}

      <div className="task-card-title">{task.title}</div>

      {task.description && (
        <div className="task-card-description">
          {task.description.length > 80 ? task.description.slice(0, 80) + '\u2026' : task.description}
        </div>
      )}

      <div className="task-card-footer">
        {showPlanBadge && plan && (
          <span className="task-card-plan" style={{ color: plan.color }}>
            {plan.name}
          </span>
        )}

        <DueDateBadge startDate={task.startDate} dueDate={task.dueDate} />
        <PriorityBadge priority={task.priority} />

        {totalSubs > 0 && (
          <span className="task-card-subtasks" title={`${completedSubs} of ${totalSubs} subtasks`}>
            {'\u2611'} {completedSubs}/{totalSubs}
          </span>
        )}

        {task.isPrivate && <span className="task-card-private" title="Private">{'\uD83D\uDD12'}</span>}

        {assignee && (
          <span className="task-card-assignee" style={{ background: assignee.color }} title={assignee.name}>
            {assignee.initials}
          </span>
        )}
      </div>
    </div>
  );
});

export default EnhancedTaskCard;
