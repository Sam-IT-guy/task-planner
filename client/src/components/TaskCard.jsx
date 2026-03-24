export default function TaskCard({ task, categories, onClick }) {
  const taskCategories = categories.filter(c => task.categories.includes(c.id));

  return (
    <div className="task-card" onClick={() => onClick(task)}>
      <div className="task-card-title">{task.title}</div>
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
