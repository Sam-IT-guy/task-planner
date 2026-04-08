import { useState } from 'react';
import BoardView from './BoardView';
import GridView from './GridView';
import GanttView from './GanttView';

const PROGRESS_BUCKETS = [
  { id: 'not_started', name: 'Not started', order: 0 },
  { id: 'in_progress', name: 'In progress', order: 1 },
  { id: 'completed', name: 'Completed', order: 2 },
];

export default function MyTasksView({
  tasks,
  labels,
  plans,
  users,
  viewMode,
  onReorder,
  onAddTask,
  onUpdateTask,
  onCardClick,
}) {
  const [filter, setFilter] = useState('all'); // 'all' | 'private'

  let filtered = tasks;
  if (filter === 'private') {
    filtered = filtered.filter(t => t.isPrivate);
  }

  // For board view: map tasks to virtual progress-based buckets
  const boardTasks = filtered.map(t => ({
    ...t,
    bucketId: t.progress || 'not_started',
  }));

  function handleBoardReorder(items) {
    // Progress-based reorder: update progress field
    const updates = items.map(item => {
      const task = tasks.find(t => t.id === item.id);
      if (task && task.progress !== item.bucketId) {
        onUpdateTask(item.id, { progress: item.bucketId });
      }
      return item;
    });
  }

  return (
    <div>
      <div className="my-tasks-filters">
        <button
          className={`filter-chip ${filter === 'all' ? 'active' : ''}`}
          onClick={() => setFilter('all')}
        >All</button>
        <button
          className={`filter-chip ${filter === 'private' ? 'active' : ''}`}
          onClick={() => setFilter('private')}
        >Private tasks</button>
      </div>

      {viewMode === 'gantt' ? (
        <GanttView tasks={filtered} plans={plans} onCardClick={onCardClick} />
      ) : viewMode === 'grid' ? (
        <GridView
          tasks={filtered}
          labels={labels}
          plans={plans}
          users={users}
          showPlanColumn={true}
          onCardClick={onCardClick}
          onUpdateTask={onUpdateTask}
          onAddTask={(data) => {
            const firstPlan = plans[0];
            if (firstPlan) onAddTask(firstPlan.id, firstPlan.buckets[0]?.id, data);
          }}
        />
      ) : (
        <BoardView
          buckets={PROGRESS_BUCKETS}
          tasks={boardTasks}
          labels={labels}
          plans={plans}
          users={users}
          showPlanBadge={true}
          onReorder={handleBoardReorder}
          onAddTask={(bucketId, data) => {
            const firstPlan = plans[0];
            if (firstPlan) onAddTask(firstPlan.id, firstPlan.buckets[0]?.id, { ...data, progress: bucketId });
          }}
          onCardClick={onCardClick}
        />
      )}
    </div>
  );
}
