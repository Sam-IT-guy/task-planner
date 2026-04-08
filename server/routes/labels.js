import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { getLabels, createLabel, updateLabel, deleteLabel } from '../store.js';

const router = Router();

// GET /api/labels
router.get('/', (req, res) => {
  res.json(getLabels());
});

// POST /api/labels
router.post('/', (req, res) => {
  const { name, color = '#3498DB' } = req.body;
  if (!name || !name.trim()) return res.status(400).json({ error: 'Name is required' });

  const existing = getLabels().find(l => l.name.toLowerCase() === name.trim().toLowerCase());
  if (existing) return res.status(409).json({ error: 'Label already exists' });

  const label = { id: uuidv4(), name: name.trim(), color };
  res.status(201).json(createLabel(label));
});

// PUT /api/labels/:id
router.put('/:id', (req, res) => {
  const { name, color } = req.body;
  if (name !== undefined && (!name || !name.trim())) {
    return res.status(400).json({ error: 'Name is required' });
  }

  if (name) {
    const existing = getLabels().find(
      l => l.name.toLowerCase() === name.trim().toLowerCase() && l.id !== req.params.id
    );
    if (existing) return res.status(409).json({ error: 'Label name already taken' });
  }

  const updates = {};
  if (name !== undefined) updates.name = name.trim();
  if (color !== undefined) updates.color = color;

  const updated = updateLabel(req.params.id, updates);
  if (!updated) return res.status(404).json({ error: 'Label not found' });
  res.json(updated);
});

// DELETE /api/labels/:id
router.delete('/:id', (req, res) => {
  const deleted = deleteLabel(req.params.id);
  if (!deleted) return res.status(404).json({ error: 'Label not found' });
  res.json({ ok: true });
});

export default router;
