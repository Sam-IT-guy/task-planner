import { Router } from 'express';
import { getSettings, updateSettings } from '../store.js';

const router = Router();

// GET /api/settings
router.get('/', (req, res) => {
  res.json(getSettings());
});

// PUT /api/settings
router.put('/', (req, res) => {
  const updated = updateSettings(req.body);
  res.json(updated);
});

export default router;
