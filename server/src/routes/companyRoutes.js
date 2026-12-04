import { Router } from 'express';
import Company from '../models/Company.js';
import { protect, allow, asyncHandler } from '../middleware/auth.js';

const router = Router();

router.get('/mine', protect, allow('recruiter'), asyncHandler(async (req, res) => {
  res.json({ company: await Company.findOne({ owner: req.user._id }) });
}));

router.put('/mine', protect, allow('recruiter'), asyncHandler(async (req, res) => {
  const name = String(req.body.name || '').trim();
  if (!name) return res.status(400).json({ message: 'Company name is required' });
  const data = { name };
  ['description', 'website', 'logoUrl'].forEach(f => { if (typeof req.body[f] === 'string') data[f] = req.body[f].trim(); });
  const company = await Company.findOneAndUpdate({ owner: req.user._id }, data, { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true });
  res.json({ company, message: 'Company profile saved' });
}));

router.get('/:id', asyncHandler(async (req, res) => {
  const company = await Company.findById(req.params.id).select('-owner');
  if (!company) return res.status(404).json({ message: 'Company not found' });
  res.json({ company });
}));

export default router;
