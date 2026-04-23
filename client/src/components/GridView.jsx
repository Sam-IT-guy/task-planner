import { useState } from 'react';
import PriorityBadge from './PriorityBadge';
import DueDateBadge from './DueDateBadge';
import InlineTaskAdd from './InlineTaskAdd';
import { PROGRESS_STATES } from '../constants';

const PROGRESS_LABELS = {
  not_started: 'Not started',
  in_progress: 'In progress',
  completed: 'Completed',
};

export default function GridView({
  tasks,
  labels,
  plans,
  users,
  showPlanColumn = false,
  onCardClick,
  onUpdateTask,
  onAddTask,
}) {
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortDir, setSortDir] = useState('desc');
  const [adding, setAdding] = useState(false);

  function handleSort(column) {
    if (sortBy === column) {
      setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(column);
      setSortDir('asc');
    }
  }

  function sortIndicator(column) {
    if (sortBy !== column) return '';
    return sortDir === 'asc' ? ' \u2191' : ' \u2193';
  }

  const sorted = [...tasks].sort((a, b) => {
    let aVal = a[sortBy];
    let bVal = b[sortBy];
    if (sortBy === 'title') {
      aVal = (aVal || '').toLowerCase();
      bVal = (bVal || '').toLowerCase();
    }
    if (sortBy === 'priority') {
      const order = { high: 0, medium: 1, low: 2 };
      aVal = aVal ? order[aVal] : 3;
      bVal = bVal ? order[bVal] : 3;
    }
    if (aVal == null) aVal = '';
    if (bVal == null) bVal = '';
    if (aVal < bVal) return sortDir === 'asc' ? -1 : 1;
    if (aVal > bVal) return sortDir === 'asc' ? 1 : -1;
    return 0;
  });

  function getPlan(task) {
    return plans.find(p => p.id === task.planId);
  }

  function getLabelNames(task) {
    return (task.labels || [])
      .map(lid => labels.find(l => l.id === lid))
      .filter(Boolean)
      .map(l => l.name)
      .join(', ');
  }

  return (
    <div className="list-view">
      <table className="list-table">
        <thead>
          <tr>
            <th onClick={() => handleSort('title')} className="sortable">
              Task Name{sortIndicator('title')}
            </th>
            {showPlanColumn && <th>Plan</th>}
            <th onClick={() => handleSort('dueDate')} className="sortable">
              Due Date{sortIndicator('dueDate')}
            </th>
            <th onClick={() => handleSort('priority')} className="sortable">
              Priority{sortIndicator('priority')}
            </th>
            <th onClick={() => handleSort('progress')} className="sortable">
              Progress{sortIndicator('progress')}
            </th>
            <th>Labels</th>
          </tr>
        </thead>
        <tbody>
          {sorted.map(task => {
            const plan = getPlan(task);
            return (
              <tr key={task.id} className="list-row" onClick={() => onCardClick(task)}>
                <td className="list-title">{task.title}</td>
                {showPlanColumn && (
                  <td>
                    {plan && (
                      <span className="grid-plan-badge" style={{ background: plan.color + '20', color: plan.color }}>
                        {plan.name}
                      </span>
                    )}
                  </td>
                )}
                <td><DueDateBadge startDate={task.startDate} dueDate={task.dueDate} /></td>
                <td><PriorityBadge priority={task.priority} showLabel /></td>
                <td onClick={e => e.stopPropagation()}>
                  <select
                    className="list-status-select"
                    value={task.progress || 'not_started'}
                    onChange={e => onUpdateTask(task.id, { progress: e.target.value })}
                  >
                    {PROGRESS_STATES.map(s => (
                      <option key={s} value={s}>{PROGRESS_LABELS[s]}</option>
                    ))}
                  </select>
                </td>
                <td className="list-categories">{getLabelNames(task)}</td>
              </tr>
            );
          })}
          {sorted.length === 0 && (
            <tr><td colSpan={showPlanColumn ? 6 : 5} className="list-empty">No tasks found</td></tr>
          )}
        </tbody>
      </table>
      <div className="grid-add-row">
        {adding ? (
          <InlineTaskAdd
            onAdd={(data) => { onAddTask(data); setAdding(false); }}
            onCancel={() => setAdding(false)}
          />
        ) : (
          <button className="grid-add-btn" onClick={() => setAdding(true)}>+ Add new task</button>
        )}
      </div>
    </div>
  );
}
