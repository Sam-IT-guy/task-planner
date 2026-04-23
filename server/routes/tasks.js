import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import {
  getTasks, getTask, createTask, updateTask, deleteTask,
  reorderTasks, getNextOrder
} from '../store.js';

const router = Router();

// POST /reorder BEFORE :id routes to avoid conflict
router.post('/reorder', (req, res) => {
  const items = req.body;
  if (!Array.isArray(items)) return res.status(400).json({ error: 'Expected array' });
  reorderTasks(items);
  res.json({ ok: true });
});

// GET /api/tasks with optional filters
router.get('/', (req, res) => {
  let tasks = getTasks();
  const { planId, progress, isPrivate } = req.query;
  if (planId) tasks = tasks.filter(t => t.planId === planId);
  if (progress) tasks = tasks.filter(t => t.progress === progress);
  if (isPrivate !== undefined) tasks = tasks.filter(t => t.isPrivate === (isPrivate === 'true'));
  res.json(tasks);
});

router.get('/:id', (req, res) => {
  const task = getTask(req.params.id);
  if (!task) return res.status(404).json({ error: 'Task not found' });
  res.json(task);
});

router.post('/', (req, res) => {
  const {
    title,
    description = '',
    planId,
    bucketId,
    priority = null,
    startDate = null,
    dueDate = null,
    assignee = null,
    ownerId = null,
    isPrivate = false,
    labels = [],
    subtasks = [],
    progress = 'not_started',
  } = req.body;

  if (!title || !title.trim()) return res.status(400).json({ error: 'Title is required' });

  const now = new Date().toISOString();
  const task = {
    id: uuidv4(),
    title: title.trim(),
    description,
    planId: planId || null,
    bucketId: bucketId || null,
    order: bucketId ? getNextOrder(bucketId) : 0,
    priority,
    startDate,
    dueDate,
    assignee,
    ownerId,
    isPrivate,
    labels,
    subtasks: subtasks.map(st => ({
      id: uuidv4(),
      title: st.title,
      completed: st.completed || false,
    })),
    progress,
    createdAt: now,
    updatedAt: now,
  };
  res.status(201).json(createTask(task));
});

router.put('/:id', (req, res) => {
  const updated = updateTask(req.params.id, req.body);
  if (!updated) return res.status(404).json({ error: 'Task not found' });
  res.json(updated);
});

router.delete('/:id', (req, res) => {
  const deleted = deleteTask(req.params.id);
  if (!deleted) return res.status(404).json({ error: 'Task not found' });
  res.json({ ok: true });
});

// Subtask routes
router.post('/:id/subtasks', (req, res) => {
  const task = getTask(req.params.id);
  if (!task) return res.status(404).json({ error: 'Task not found' });

  const { title } = req.body;
  if (!title || !title.trim()) return res.status(400).json({ error: 'Title is required' });

  const subtask = { id: uuidv4(), title: title.trim(), completed: false };
  const subtasks = [...(task.subtasks || []), subtask];
  const updated = updateTask(req.params.id, { subtasks });
  res.status(201).json(updated);
});

router.put('/:id/subtasks/:subtaskId', (req, res) => {
  const task = getTask(req.params.id);
  if (!task) return res.status(404).json({ error: 'Task not found' });

  const subtasks = (task.subtasks || []).map(st => {
    if (st.id === req.params.subtaskId) {
      return { ...st, ...req.body };
    }
    return st;
  });

  const found = (task.subtasks || []).some(st => st.id === req.params.subtaskId);
  if (!found) return res.status(404).json({ error: 'Subtask not found' });

  const updated = updateTask(req.params.id, { subtasks });
  res.json(updated);
});

router.delete('/:id/subtasks/:subtaskId', (req, res) => {
  const task = getTask(req.params.id);
  if (!task) return res.status(404).json({ error: 'Task not found' });

  const subtasks = (task.subtasks || []).filter(st => st.id !== req.params.subtaskId);
  if (subtasks.length === (task.subtasks || []).length) {
    return res.status(404).json({ error: 'Subtask not found' });
  }

  const updated = updateTask(req.params.id, { subtasks });
  res.json(updated);
});

export default router;
