import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import {
  getCategories, createCategory, updateCategory, deleteCategory
} from '../store.js';

const router = Router();

router.get('/', (req, res) => {
  res.json(getCategories());
});

router.post('/', (req, res) => {
  const { name } = req.body;
  if (!name || !name.trim()) return res.status(400).json({ error: 'Name is required' });
  const existing = getCategories().find(c => c.name.toLowerCase() === name.trim().toLowerCase());
  if (existing) return res.status(409).json({ error: 'Category already exists' });
  const category = { id: uuidv4(), name: name.trim() };
  res.status(201).json(createCategory(category));
});

router.put('/:id', (req, res) => {
  const { name } = req.body;
  if (!name || !name.trim()) return res.status(400).json({ error: 'Name is required' });
  const existing = getCategories().find(c => c.name.toLowerCase() === name.trim().toLowerCase() && c.id !== req.params.id);
  if (existing) return res.status(409).json({ error: 'Category name already taken' });
  const updated = updateCategory(req.params.id, { name: name.trim() });
  if (!updated) return res.status(404).json({ error: 'Category not found' });
  res.json(updated);
});

router.delete('/:id', (req, res) => {
  const deleted = deleteCategory(req.params.id);
  if (!deleted) return res.status(404).json({ error: 'Category not found' });
  res.json({ ok: true });
});

export default router;
