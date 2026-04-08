import { useState } from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import EnhancedTaskCard from './EnhancedTaskCard';
import InlineTaskAdd from './InlineTaskAdd';

function SortableCard({ id, children }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  };
  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      {children}
    </div>
  );
}

export default function BucketColumn({
  bucket,
  tasks,
  labels,
  plans,
  users,
  showPlanBadge,
  onAddTask,
  onCardClick,
}) {
  const [adding, setAdding] = useState(false);
  const sorted = [...tasks].sort((a, b) => a.order - b.order);
  const ids = sorted.map(t => t.id);

  const { setNodeRef, isOver } = useDroppable({ id: bucket.id });

  return (
    <div className="kanban-column">
      <div className="kanban-column-header">
        <span className="kanban-column-title">{bucket.name}</span>
        <span className="kanban-column-count">{tasks.length}</span>
        <button className="kanban-add-btn" onClick={() => setAdding(true)}>+</button>
      </div>
      <div
        ref={setNodeRef}
        className="kanban-column-body"
        style={isOver ? { borderColor: 'var(--accent)' } : undefined}
      >
        {adding && (
          <InlineTaskAdd
            onAdd={(data) => { onAddTask(data); setAdding(false); }}
            onCancel={() => setAdding(false)}
          />
        )}
        <SortableContext items={ids} strategy={verticalListSortingStrategy}>
          {sorted.map(task => (
            <SortableCard key={task.id} id={task.id}>
              <EnhancedTaskCard
                task={task}
                labels={labels}
                plans={plans}
                users={users}
                showPlanBadge={showPlanBadge}
                onClick={() => onCardClick(task)}
              />
            </SortableCard>
          ))}
        </SortableContext>
      </div>
    </div>
  );
}
