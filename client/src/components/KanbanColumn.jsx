import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import TaskCard from './TaskCard';

function SortableCard({ task, categories, onClick }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: task.id
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      <TaskCard task={task} categories={categories} onClick={onClick} />
    </div>
  );
}

const STATUS_LABELS = {
  backlog: 'Backlog',
  planning: 'Planning',
  doing: 'Doing',
  done: 'Done'
};

export default function KanbanColumn({ status, tasks, categories, onAddTask, onCardClick }) {
  const { setNodeRef } = useDroppable({ id: status });
  const sorted = [...tasks].sort((a, b) => a.order - b.order);
  const taskIds = sorted.map(t => t.id);

  return (
    <div className="kanban-column" data-status={status}>
      <div className="kanban-column-header">
        <span className="kanban-column-title">{STATUS_LABELS[status]}</span>
        <span className="kanban-column-count">{tasks.length}</span>
        <button className="kanban-add-btn" onClick={() => onAddTask(status)} title="Add task">+</button>
      </div>
      <SortableContext items={taskIds} strategy={verticalListSortingStrategy}>
        <div className="kanban-column-body" ref={setNodeRef}>
          {sorted.map(task => (
            <SortableCard
              key={task.id}
              task={task}
              categories={categories}
              onClick={onCardClick}
            />
          ))}
        </div>
      </SortableContext>
    </div>
  );
}
