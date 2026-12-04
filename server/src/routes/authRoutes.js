import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { protect, asyncHandler } from '../middleware/auth.js';
import { uploadResume } from '../utils/upload.js';
import ResumeFile from '../models/ResumeFile.js';
import crypto from 'crypto';

const router = Router();
const emailOk = e => /^\S+@\S+\.\S+$/.test(e);
export const safeUser = u => ({
  id: u._id, name: u.name, email: u.email, role: u.role,
  phone: u.phone, skills: u.skills, education: u.education, experience: u.experience,
  portfolioUrl: u.portfolioUrl, linkedinUrl: u.linkedinUrl, githubUrl: u.githubUrl,
  resumeFile: u.resumeFile
});
const sign = user => jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '1d' });

router.post('/register', asyncHandler(async (req, res) => {
  const { name, password } = req.body;
  const email = String(req.body.email || '').toLowerCase().trim();
  const role = req.body.role || 'candidate';
  if (!name?.trim() || !email || !password) return res.status(400).json({ message: 'Name, email and password are required' });
  if (!emailOk(email)) return res.status(400).json({ message: 'Enter a valid email address' });
  if (password.length < 8) return res.status(400).json({ message: 'Password must be at least 8 characters' });
  // Admin accounts can NOT be created publicly (created via seed script only)
  if (!['candidate', 'recruiter'].includes(role)) return res.status(400).json({ message: 'Invalid role' });
  if (await User.findOne({ email })) return res.status(409).json({ message: 'Email is already registered' });
  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({ name: name.trim(), email, passwordHash, role });
  res.status(201).json({ token: sign(user), user: safeUser(user) });
}));

router.post('/login', asyncHandler(async (req, res) => {
  const email = String(req.body.email || '').toLowerCase().trim();
  const user = await User.findOne({ email });
  if (!user || !(await bcrypt.compare(req.body.password || '', user.passwordHash)))
    return res.status(401).json({ message: 'Incorrect email or password' });
  if (!user.isActive) return res.status(403).json({ message: 'Your account has been deactivated' });
  res.json({ token: sign(user), user: safeUser(user) });
}));

router.get('/me', protect, (req, res) => res.json({ user: safeUser(req.user) }));

router.put('/profile', protect, asyncHandler(async (req, res) => {
  const fields = ['name', 'phone', 'education', 'experience', 'portfolioUrl', 'linkedinUrl', 'githubUrl'];
  const update = {};
  fields.forEach(f => { if (typeof req.body[f] === 'string') update[f] = req.body[f].trim(); });
  if (update.name === '') return res.status(400).json({ message: 'Name cannot be empty' });
  if (req.body.skills !== undefined)
    update.skills = (Array.isArray(req.body.skills) ? req.body.skills : String(req.body.skills).split(','))
      .map(s => String(s).trim()).filter(Boolean);
  const user = await User.findByIdAndUpdate(req.user._id, update, { new: true, runValidators: true });
  res.json({ user: safeUser(user) });
}));

router.put('/password', protect, asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id);
  if (!(await bcrypt.compare(currentPassword || '', user.passwordHash)))
    return res.status(400).json({ message: 'Current password is incorrect' });
  if (!newPassword || newPassword.length < 8) return res.status(400).json({ message: 'New password must be at least 8 characters' });
  user.passwordHash = await bcrypt.hash(newPassword, 12);
  await user.save();
  res.json({ message: 'Password changed successfully' });
}));

router.post('/resume', protect, uploadResume.single('resume'), asyncHandler(async (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'Please choose a PDF file' });
  const doc = await ResumeFile.create({ owner: req.user._id, filename: req.file.originalname, data: req.file.buffer });
  const user = await User.findByIdAndUpdate(req.user._id, { resumeFile: String(doc._id) }, { new: true });
  res.json({ user: safeUser(user), message: 'Resume uploaded' });
}));

// Forgot / reset password (no email server in this demo: the reset link is returned when DEMO_RESET_LINK=true)
router.post('/forgot-password', asyncHandler(async (req, res) => {
  const email = String(req.body.email || '').toLowerCase().trim();
  if (!emailOk(email)) return res.status(400).json({ message: 'Enter a valid email address' });
  const user = await User.findOne({ email });
  const out = { message: 'If this email is registered, a password reset link has been generated.' };
  if (user && user.isActive) {
    const token = crypto.randomBytes(32).toString('hex');
    user.resetTokenHash = crypto.createHash('sha256').update(token).digest('hex');
    user.resetTokenExpires = new Date(Date.now() + 30 * 60 * 1000);
    await user.save();
    const base = (process.env.CLIENT_URL || 'http://localhost:5173').split(',')[0];
    const link = `${base}/reset-password/${token}`;
    console.log(`[DEMO] Password reset link for ${email}: ${link}`);
    if (process.env.DEMO_RESET_LINK === 'true') out.resetLink = link;
  }
  res.json(out);
}));

router.post('/reset-password/:token', asyncHandler(async (req, res) => {
  const { password } = req.body;
  if (!password || password.length < 8) return res.status(400).json({ message: 'Password must be at least 8 characters' });
  const hash = crypto.createHash('sha256').update(req.params.token).digest('hex');
  const user = await User.findOne({ resetTokenHash: hash, resetTokenExpires: { $gt: new Date() } });
  if (!user) return res.status(400).json({ message: 'Reset link is invalid or has expired' });
  user.passwordHash = await bcrypt.hash(password, 12);
  user.resetTokenHash = undefined;
  user.resetTokenExpires = undefined;
  await user.save();
  res.json({ message: 'Password reset successful. You can log in now.' });
}));

export default router;
