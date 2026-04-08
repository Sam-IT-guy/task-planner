import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import {
  getPlans, getPlan, createPlan, updatePlan, deletePlan,
  addBucket, updateBucket, deleteBucket
} from '../store.js';

const router = Router();

// GET /api/plans
router.get('/', (req, res) => {
  res.json(getPlans());
});

// GET /api/plans/:id
router.get('/:id', (req, res) => {
  const plan = getPlan(req.params.id);
  if (!plan) return res.status(404).json({ error: 'Plan not found' });
  res.json(plan);
});

// POST /api/plans
router.post('/', (req, res) => {
  const { name, description = '', color = '#3498DB', templateId = null, buckets = [] } = req.body;
  if (!name || !name.trim()) return res.status(400).json({ error: 'Name is required' });

  const now = new Date().toISOString();
  const plan = {
    id: uuidv4(),
    name: name.trim(),
    description,
    color,
    templateId,
    buckets: buckets.map((b, i) => ({
      id: uuidv4(),
      name: typeof b === 'string' ? b : b.name,
      order: i,
    })),
    pinned: false,
    createdBy: req.body.createdBy || null,
    createdAt: now,
    updatedAt: now,
  };

  res.status(201).json(createPlan(plan));
});

// PUT /api/plans/:id
router.put('/:id', (req, res) => {
  const { name, description, color, pinned } = req.body;
  const updates = {};
  if (name !== undefined) updates.name = name;
  if (description !== undefined) updates.description = description;
  if (color !== undefined) updates.color = color;
  if (pinned !== undefined) updates.pinned = pinned;

  const updated = updatePlan(req.params.id, updates);
  if (!updated) return res.status(404).json({ error: 'Plan not found' });
  res.json(updated);
});

// DELETE /api/plans/:id
router.delete('/:id', (req, res) => {
  const deleted = deletePlan(req.params.id);
  if (!deleted) return res.status(404).json({ error: 'Plan not found' });
  res.json({ ok: true });
});

// POST /api/plans/:id/buckets
router.post('/:id/buckets', (req, res) => {
  const { name } = req.body;
  if (!name || !name.trim()) return res.status(400).json({ error: 'Name is required' });

  const plan = getPlan(req.params.id);
  if (!plan) return res.status(404).json({ error: 'Plan not found' });

  const maxOrder = plan.buckets.length > 0
    ? Math.max(...plan.buckets.map(b => b.order))
    : -1;

  const bucket = { id: uuidv4(), name: name.trim(), order: maxOrder + 1 };
  const updated = addBucket(req.params.id, bucket);
  res.status(201).json(updated);
});

// PUT /api/plans/:id/buckets/:bucketId
router.put('/:id/buckets/:bucketId', (req, res) => {
  const { name, order } = req.body;
  const updates = {};
  if (name !== undefined) updates.name = name;
  if (order !== undefined) updates.order = order;

  const updated = updateBucket(req.params.id, req.params.bucketId, updates);
  if (!updated) return res.status(404).json({ error: 'Plan or bucket not found' });
  res.json(updated);
});

// DELETE /api/plans/:id/buckets/:bucketId
router.delete('/:id/buckets/:bucketId', (req, res) => {
  const updated = deleteBucket(req.params.id, req.params.bucketId);
  if (!updated) return res.status(404).json({ error: 'Plan or bucket not found' });
  res.json(updated);
});

export default router;
