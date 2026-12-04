import { Router } from 'express';
import Notification from '../models/Notification.js';
import { protect, asyncHandler } from '../middleware/auth.js';

const router = Router();
router.use(protect);

router.get('/', asyncHandler(async (req, res) => {
  const notifications = await Notification.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(50);
  const unread = await Notification.countDocuments({ user: req.user._id, readAt: null });
  res.json({ notifications, unread });
}));

router.patch('/read-all', asyncHandler(async (req, res) => {
  await Notification.updateMany({ user: req.user._id, readAt: null }, { readAt: new Date() });
  res.json({ message: 'All marked as read' });
}));

router.patch('/:id/read', asyncHandler(async (req, res) => {
  const n = await Notification.findOneAndUpdate({ _id: req.params.id, user: req.user._id }, { readAt: new Date() }, { new: true });
  if (!n) return res.status(404).json({ message: 'Notification not found' });
  res.json({ notification: n });
}));

export default router;
