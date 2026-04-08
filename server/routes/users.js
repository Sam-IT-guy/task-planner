import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { getUsers, getUser, createUser, updateUser, deleteUser } from '../store.js';

const router = Router();

// GET /api/users
router.get('/', (req, res) => {
  res.json(getUsers());
});

// POST /api/users
router.post('/', (req, res) => {
  const { name, initials, color = '#3498DB' } = req.body;
  if (!name || !name.trim()) return res.status(400).json({ error: 'Name is required' });

  const user = {
    id: uuidv4(),
    name: name.trim(),
    initials: initials || name.trim().substring(0, 2).toUpperCase(),
    color,
  };
  res.status(201).json(createUser(user));
});

// PUT /api/users/:id
router.put('/:id', (req, res) => {
  const updated = updateUser(req.params.id, req.body);
  if (!updated) return res.status(404).json({ error: 'User not found' });
  res.json(updated);
});

// DELETE /api/users/:id
router.delete('/:id', (req, res) => {
  const deleted = deleteUser(req.params.id);
  if (!deleted) return res.status(404).json({ error: 'User not found' });
  res.json({ ok: true });
});

export default router;
