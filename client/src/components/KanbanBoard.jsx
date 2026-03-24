import { useState, useRef } from 'react';
import {
  DndContext,
  DragOverlay,
  closestCorners,
  PointerSensor,
  useSensor,
  useSensors
} from '@dnd-kit/core';
import { arrayMove } from '@dnd-kit/sortable';
import KanbanColumn from './KanbanColumn';
import TaskCard from './TaskCard';

const STATUSES = ['backlog', 'planning', 'doing', 'done'];

export default function KanbanBoard({ tasks, categories, onReorder, onAddTask, onCardClick }) {
  const [activeId, setActiveId] = useState(null);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));
  // Track the original column of the dragged task (before any cross-column move)
  const dragOriginRef = useRef(null);

  const tasksByStatus = {};
  for (const s of STATUSES) {
    tasksByStatus[s] = tasks.filter(t => t.status === s);
  }

  function findContainer(id) {
    if (STATUSES.includes(id)) return id;
    const task = tasks.find(t => t.id === id);
    return task ? task.status : null;
  }

  function handleDragStart(event) {
    setActiveId(event.active.id);
    dragOriginRef.current = findContainer(event.active.id);
  }

  function handleDragEnd(event) {
    const { active, over } = event;
    const originStatus = dragOriginRef.current;
    setActiveId(null);
    dragOriginRef.current = null;
    if (!over || !originStatus) return;

    const overContainer = STATUSES.includes(over.id)
      ? over.id
      : findContainer(over.id);

    if (!overContainer) return;

    const isCrossColumn = originStatus !== overContainer;

    // Build the target column's task list
    let targetTasks = tasks
      .filter(t => t.status === overContainer && t.id !== active.id)
      .sort((a, b) => a.order - b.order);

    const activeTask = tasks.find(t => t.id === active.id);
    if (!activeTask) return;

    // Determine insert position
    if (STATUSES.includes(over.id)) {
      // Dropped on empty column area — append to end
      targetTasks.push(activeTask);
    } else {
      // Dropped on a specific card
      const overIndex = targetTasks.findIndex(t => t.id === over.id);
      if (overIndex === -1) {
        targetTasks.push(activeTask);
      } else if (!isCrossColumn) {
        // Same column reorder — use arrayMove on original list
        const origList = tasks
          .filter(t => t.status === overContainer)
          .sort((a, b) => a.order - b.order);
        const oldIdx = origList.findIndex(t => t.id === active.id);
        const newIdx = origList.findIndex(t => t.id === over.id);
        targetTasks = arrayMove(origList, oldIdx, newIdx);
      } else {
        // Cross-column — insert at over position
        targetTasks.splice(overIndex, 0, activeTask);
      }
    }

    // Build reorder payload for target column
    const items = targetTasks.map((t, i) => ({
      id: t.id,
      status: overContainer,
      order: i
    }));

    // If cross-column, also reorder the source column
    if (isCrossColumn) {
      const sourceTasks = tasks
        .filter(t => t.status === originStatus && t.id !== active.id)
        .sort((a, b) => a.order - b.order);
      sourceTasks.forEach((t, i) => {
        items.push({ id: t.id, status: originStatus, order: i });
      });
    }

    onReorder(items);
  }

  const activeTask = activeId ? tasks.find(t => t.id === activeId) : null;

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="kanban-board">
        {STATUSES.map(status => (
          <KanbanColumn
            key={status}
            status={status}
            tasks={tasksByStatus[status]}
            categories={categories}
            onAddTask={onAddTask}
            onCardClick={onCardClick}
          />
        ))}
      </div>
      <DragOverlay>
        {activeTask ? <TaskCard task={activeTask} categories={categories} onClick={() => {}} /> : null}
      </DragOverlay>
    </DndContext>
  );
}
