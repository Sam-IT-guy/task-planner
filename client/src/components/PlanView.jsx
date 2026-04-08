import BoardView from './BoardView';
import GridView from './GridView';
import GanttView from './GanttView';

export default function PlanView({
  plan,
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
  if (!plan) return null;
  const planTasks = tasks.filter(t => t.planId === plan.id);

  if (viewMode === 'gantt') {
    return (
      <GanttView
        tasks={planTasks}
        plans={plans}
        onCardClick={onCardClick}
      />
    );
  }

  if (viewMode === 'grid') {
    return (
      <GridView
        tasks={planTasks}
        labels={labels}
        plans={plans}
        users={users}
        showPlanColumn={false}
        onCardClick={onCardClick}
        onUpdateTask={onUpdateTask}
        onAddTask={(data) => onAddTask(plan.id, plan.buckets[0]?.id, data)}
      />
    );
  }

  return (
    <BoardView
      buckets={plan.buckets}
      tasks={planTasks}
      labels={labels}
      plans={plans}
      users={users}
      showPlanBadge={false}
      onReorder={onReorder}
      onAddTask={(bucketId, data) => onAddTask(plan.id, bucketId, data)}
      onCardClick={onCardClick}
    />
  );
}
