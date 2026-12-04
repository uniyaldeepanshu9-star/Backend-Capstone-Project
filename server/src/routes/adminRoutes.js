import { Router } from 'express';
import User from '../models/User.js';
import Job from '../models/Job.js';
import Application from '../models/Application.js';
import Company from '../models/Company.js';
import { protect, allow, asyncHandler } from '../middleware/auth.js';

const router = Router();
router.use(protect, allow('admin'));

router.get('/users', asyncHandler(async (_req, res) => {
  const users = await User.find().select('-passwordHash').sort({ createdAt: -1 });
  res.json({ users });
}));

router.get('/stats', asyncHandler(async (_req, res) => {
  const [users, candidates, recruiters, jobs, applications] = await Promise.all([
    User.countDocuments(), User.countDocuments({ role: 'candidate' }), User.countDocuments({ role: 'recruiter' }),
    Job.countDocuments(), Application.countDocuments()
  ]);
  res.json({ users, candidates, recruiters, jobs, applications });
}));

router.patch('/users/:id/active', asyncHandler(async (req, res) => {
  if (String(req.user._id) === req.params.id) return res.status(400).json({ message: 'You cannot deactivate yourself' });
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: 'User not found' });
  user.isActive = !user.isActive;
  await user.save();
  res.json({ message: user.isActive ? 'User activated' : 'User deactivated', isActive: user.isActive });
}));

router.get('/companies', asyncHandler(async (_req, res) => {
  const companies = await Company.find().populate('owner', 'name email').sort({ createdAt: -1 });
  res.json({ companies });
}));

router.patch('/companies/:id/verify', asyncHandler(async (req, res) => {
  const status = req.body.status;
  if (!['pending', 'verified', 'rejected'].includes(status)) return res.status(400).json({ message: 'Invalid status' });
  const company = await Company.findByIdAndUpdate(req.params.id, { verificationStatus: status }, { new: true });
  if (!company) return res.status(404).json({ message: 'Company not found' });
  res.json({ company, message: `Company marked ${status}` });
}));

export default router;
