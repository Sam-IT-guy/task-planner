export default function TaskCard({ task, categories, onClick }) {
  const taskCategories = categories.filter(c => task.categories.includes(c.id));

  return (
    <div className="task-card" data-status={task.status} onClick={() => onClick(task)}>
      <div className="task-card-title">{task.title}</div>
      {task.description && (
        <div className="task-card-description">
          {task.description.length > 80 ? task.description.slice(0, 80) + '\u2026' : task.description}
        </div>
      )}
      {taskCategories.length > 0 && (
        <div className="task-card-tags">
          {taskCategories.map(c => (
            <span key={c.id} className="tag">{c.name}</span>
          ))}
        </div>
      )}
    </div>
  );
}
