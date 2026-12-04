import { Router } from 'express';
import Job from '../models/Job.js';
import Application from '../models/Application.js';
import Company from '../models/Company.js';
import { protect, allow, asyncHandler } from '../middleware/auth.js';

const router = Router();
const escapeRegex = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const pick = (body) => {
  const out = {};
  ['title', 'company', 'description', 'type', 'location', 'stipend', 'experience', 'status'].forEach(f => {
    if (typeof body[f] === 'string') out[f] = body[f].trim();
  });
  if (body.remote !== undefined) out.remote = body.remote === true || body.remote === 'true';
  if (body.deadline !== undefined) out.deadline = body.deadline ? new Date(body.deadline) : undefined;
  if (body.skills !== undefined)
    out.skills = (Array.isArray(body.skills) ? body.skills : String(body.skills).split(','))
      .map(s => String(s).trim()).filter(Boolean);
  return out;
};
const validate = d => {
  if (!d.title || !d.company || !d.description || !d.location) return 'Title, company, description and location are required';
  if (d.deadline && isNaN(d.deadline.getTime())) return 'Invalid deadline date';
  return null;
};

// Public list with search, filters and pagination
router.get('/', asyncHandler(async (req, res) => {
  const filter = { status: 'open' };
  const { q, type, location, skill, remote } = req.query;
  if (q) {
    const rx = { $regex: escapeRegex(String(q)), $options: 'i' };
    filter.$or = [{ title: rx }, { company: rx }, { skills: rx }];
  }
  if (type) filter.type = type;
  if (location) filter.location = { $regex: escapeRegex(String(location)), $options: 'i' };
  if (skill) filter.skills = { $regex: escapeRegex(String(skill)), $options: 'i' };
  if (remote === 'true') filter.remote = true;
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const limit = Math.min(parseInt(req.query.limit) || 9, 50);
  const [jobs, total] = await Promise.all([
    Job.find(filter).populate('recruiter', 'name').sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    Job.countDocuments(filter)
  ]);
  res.json({ jobs, total, page, pages: Math.ceil(total / limit) || 1 });
}));

// Recruiter's own listings (all statuses) / admin sees all
router.get('/mine/list', protect, allow('recruiter', 'admin'), asyncHandler(async (req, res) => {
  const filter = req.user.role === 'admin' ? {} : { recruiter: req.user._id };
  const jobs = await Job.find(filter).populate('recruiter', 'name').sort({ createdAt: -1 }).lean();
  const counts = await Application.aggregate([
    { $match: { job: { $in: jobs.map(j => j._id) } } },
    { $group: { _id: '$job', n: { $sum: 1 } } }
  ]);
  const map = Object.fromEntries(counts.map(c => [String(c._id), c.n]));
  res.json({ jobs: jobs.map(j => ({ ...j, applicantCount: map[String(j._id)] || 0 })) });
}));

router.get('/:id', asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id).populate('recruiter', 'name email').populate('companyRef', 'name description website logoUrl verificationStatus');
  if (!job) return res.status(404).json({ message: 'Job not found' });
  res.json({ job });
}));

router.post('/', protect, allow('recruiter'), asyncHandler(async (req, res) => {
  const data = pick(req.body);
  const company = await Company.findOne({ owner: req.user._id });
  if (company) { data.companyRef = company._id; if (!data.company) data.company = company.name; }
  const err = validate(data);
  if (err) return res.status(400).json({ message: err });
  const job = await Job.create({ ...data, recruiter: req.user._id });
  res.status(201).json({ job });
}));

router.put('/:id', protect, allow('recruiter', 'admin'), asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) return res.status(404).json({ message: 'Job not found' });
  if (req.user.role !== 'admin' && !job.recruiter.equals(req.user._id))
    return res.status(403).json({ message: 'You can edit only your own listings' });
  const data = pick(req.body);
  Object.assign(job, data);
  const err = validate(job);
  if (err) return res.status(400).json({ message: err });
  await job.save();
  res.json({ job });
}));

router.delete('/:id', protect, allow('recruiter', 'admin'), asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) return res.status(404).json({ message: 'Job not found' });
  if (req.user.role !== 'admin' && !job.recruiter.equals(req.user._id))
    return res.status(403).json({ message: 'You can delete only your own listings' });
  await Application.deleteMany({ job: job._id });
  await job.deleteOne();
  res.json({ message: 'Job deleted' });
}));

export default router;
