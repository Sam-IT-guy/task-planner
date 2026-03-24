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

router.get('/', (req, res) => {
  res.json(getTasks());
});

router.get('/:id', (req, res) => {
  const task = getTask(req.params.id);
  if (!task) return res.status(404).json({ error: 'Task not found' });
  res.json(task);
});

router.post('/', (req, res) => {
  const { title, description = '', status = 'backlog', categories = [] } = req.body;
  if (!title || !title.trim()) return res.status(400).json({ error: 'Title is required' });
  const now = new Date().toISOString();
  const task = {
    id: uuidv4(),
    title: title.trim(),
    description,
    status,
    categories,
    order: getNextOrder(status),
    createdAt: now,
    updatedAt: now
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

export default router;
