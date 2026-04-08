import { useState, useRef } from 'react';
import {
  DndContext,
  DragOverlay,
  closestCorners,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { arrayMove } from '@dnd-kit/sortable';
import BucketColumn from './BucketColumn';
import EnhancedTaskCard from './EnhancedTaskCard';

export default function BoardView({
  buckets,
  tasks,
  labels,
  plans,
  users,
  showPlanBadge = false,
  onReorder,
  onAddTask,
  onCardClick,
}) {
  const [activeId, setActiveId] = useState(null);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));
  const dragOriginRef = useRef(null);

  const bucketIds = buckets.map(b => b.id);

  function findContainer(id) {
    if (bucketIds.includes(id)) return id;
    const task = tasks.find(t => t.id === id);
    return task ? task.bucketId : null;
  }

  function handleDragStart(event) {
    setActiveId(event.active.id);
    dragOriginRef.current = findContainer(event.active.id);
  }

  function handleDragEnd(event) {
    const { active, over } = event;
    const originBucket = dragOriginRef.current;
    setActiveId(null);
    dragOriginRef.current = null;
    if (!over || !originBucket) return;

    const overContainer = bucketIds.includes(over.id)
      ? over.id
      : findContainer(over.id);
    if (!overContainer) return;

    const isCrossColumn = originBucket !== overContainer;

    let targetTasks = tasks
      .filter(t => t.bucketId === overContainer && t.id !== active.id)
      .sort((a, b) => a.order - b.order);

    const activeTask = tasks.find(t => t.id === active.id);
    if (!activeTask) return;

    if (bucketIds.includes(over.id)) {
      targetTasks.push(activeTask);
    } else {
      const overIndex = targetTasks.findIndex(t => t.id === over.id);
      if (overIndex === -1) {
        targetTasks.push(activeTask);
      } else if (!isCrossColumn) {
        const origList = tasks
          .filter(t => t.bucketId === overContainer)
          .sort((a, b) => a.order - b.order);
        const oldIdx = origList.findIndex(t => t.id === active.id);
        const newIdx = origList.findIndex(t => t.id === over.id);
        targetTasks = arrayMove(origList, oldIdx, newIdx);
      } else {
        targetTasks.splice(overIndex, 0, activeTask);
      }
    }

    const items = targetTasks.map((t, i) => ({
      id: t.id,
      bucketId: overContainer,
      order: i,
    }));

    if (isCrossColumn) {
      const sourceTasks = tasks
        .filter(t => t.bucketId === originBucket && t.id !== active.id)
        .sort((a, b) => a.order - b.order);
      sourceTasks.forEach((t, i) => {
        items.push({ id: t.id, bucketId: originBucket, order: i });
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
        {buckets.map(bucket => (
          <BucketColumn
            key={bucket.id}
            bucket={bucket}
            tasks={tasks.filter(t => t.bucketId === bucket.id)}
            labels={labels}
            plans={plans}
            users={users}
            showPlanBadge={showPlanBadge}
            onAddTask={(data) => onAddTask(bucket.id, data)}
            onCardClick={onCardClick}
          />
        ))}
      </div>
      <DragOverlay>
        {activeTask ? (
          <EnhancedTaskCard task={activeTask} labels={labels} plans={plans} users={users} />
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
