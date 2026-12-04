import { Router } from 'express';
import Application from '../models/Application.js';
import Job from '../models/Job.js';
import Notification from '../models/Notification.js';
import { protect, allow, asyncHandler } from '../middleware/auth.js';
import { uploadResume } from '../utils/upload.js';
import User from '../models/User.js';
import ResumeFile from '../models/ResumeFile.js';

const router = Router();
const STATUSES = ['Applied', 'Shortlisted', 'Interview', 'Rejected'];

router.post('/:jobId', protect, allow('candidate'), uploadResume.single('resume'), asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.jobId);
  if (!job) return res.status(404).json({ message: 'Job not found' });
  if (job.status !== 'open') return res.status(400).json({ message: 'This listing is closed' });
  if (job.deadline && job.deadline < new Date()) return res.status(400).json({ message: 'The application deadline has passed' });
  if (await Application.findOne({ job: job._id, candidate: req.user._id }))
    return res.status(409).json({ message: 'You have already applied to this job' });
  let resumeFile = req.user.resumeFile;
  if (req.file) {
    const doc = await ResumeFile.create({ owner: req.user._id, filename: req.file.originalname, data: req.file.buffer });
    resumeFile = String(doc._id);
    await User.findByIdAndUpdate(req.user._id, { resumeFile });
  }
  if (!resumeFile) return res.status(400).json({ message: 'Please upload a PDF resume (or add one in your profile)' });
  const application = await Application.create({
    job: job._id, candidate: req.user._id, coverNote: (req.body.coverNote || '').trim(), resumeFile
  });
  await Notification.create({
    user: job.recruiter, message: `${req.user.name} applied for "${job.title}"`, link: `/jobs/${job._id}/applicants`
  });
  res.status(201).json({ application, message: 'Application submitted successfully' });
}));

router.get('/mine', protect, allow('candidate'), asyncHandler(async (req, res) => {
  const applications = await Application.find({ candidate: req.user._id }).populate('job').sort({ createdAt: -1 });
  res.json({ applications });
}));

router.get('/job/:jobId', protect, allow('recruiter', 'admin'), asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.jobId);
  if (!job) return res.status(404).json({ message: 'Job not found' });
  if (req.user.role !== 'admin' && !job.recruiter.equals(req.user._id))
    return res.status(403).json({ message: 'Not your job listing' });
  const applications = await Application.find({ job: job._id }).sort({ createdAt: -1 })
    .populate('candidate', 'name email phone skills education experience portfolioUrl linkedinUrl githubUrl');
  res.json({ job, applications });
}));

router.patch('/:id/status', protect, allow('recruiter', 'admin'), asyncHandler(async (req, res) => {
  const application = await Application.findById(req.params.id).populate('job');
  if (!application) return res.status(404).json({ message: 'Application not found' });
  if (req.user.role !== 'admin' && !application.job.recruiter.equals(req.user._id))
    return res.status(403).json({ message: 'Not your applicant' });
  const { status, recruiterNotes } = req.body;
  if (status !== undefined) {
    if (!STATUSES.includes(status)) return res.status(400).json({ message: 'Invalid status' });
    if (status !== application.status) {
      application.status = status;
      await Notification.create({
        user: application.candidate,
        message: `Your application for "${application.job.title}" is now: ${status}`,
        link: '/my-applications'
      });
    }
  }
  if (typeof recruiterNotes === 'string') application.recruiterNotes = recruiterNotes.trim();
  await application.save();
  res.json({ application });
}));

export default router;
