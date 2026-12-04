import { Router } from 'express';
import mongoose from 'mongoose';
import Application from '../models/Application.js';
import Job from '../models/Job.js';
import ResumeFile from '../models/ResumeFile.js';
import { protect, asyncHandler } from '../middleware/auth.js';

const router = Router();

// Resumes are private: only the owner, the recruiter who received the application, or an admin can open them
router.get('/resume/:id', protect, asyncHandler(async (req, res) => {
  const id = req.params.id;
  if (!mongoose.isValidObjectId(id)) return res.status(400).json({ message: 'Invalid file id' });
  const file = await ResumeFile.findById(id);
  if (!file) return res.status(404).json({ message: 'File not found' });
  let allowed = req.user.role === 'admin' || String(file.owner) === String(req.user._id);
  if (!allowed && req.user.role === 'recruiter') {
    const apps = await Application.find({ resumeFile: id }).select('job');
    const jobs = await Job.find({ _id: { $in: apps.map(a => a.job) }, recruiter: req.user._id }).limit(1);
    allowed = jobs.length > 0;
  }
  if (!allowed) return res.status(403).json({ message: 'You cannot access this file' });
  res.set({ 'Content-Type': file.contentType, 'Content-Disposition': `attachment; filename="${file.filename.replace(/"/g, '')}"` });
  res.send(file.data);
}));

export default router;
