import mongoose from 'mongoose';
const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ['candidate', 'recruiter', 'admin'], default: 'candidate' },
  isActive: { type: Boolean, default: true },
  phone: { type: String, default: '' },
  skills: [{ type: String }],
  education: { type: String, default: '' },
  experience: { type: String, default: '' },
  portfolioUrl: { type: String, default: '' },
  linkedinUrl: { type: String, default: '' },
  githubUrl: { type: String, default: '' },
  resumeFile: { type: String, default: '' }, // id of ResumeFile document
  resetTokenHash: { type: String, select: false },
  resetTokenExpires: { type: Date, select: false }
}, { timestamps: true });
export default mongoose.model('User', userSchema);
