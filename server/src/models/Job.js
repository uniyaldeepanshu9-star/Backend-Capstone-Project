import mongoose from 'mongoose';
const jobSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  company: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  type: { type: String, enum: ['Internship', 'Full-time', 'Part-time'], default: 'Internship' },
  location: { type: String, required: true, trim: true },
  remote: { type: Boolean, default: false },
  skills: [{ type: String }],
  stipend: { type: String, default: 'Not specified' },
  experience: { type: String, default: 'Fresher' },
  deadline: { type: Date },
  status: { type: String, enum: ['open', 'closed'], default: 'open' },
  companyRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Company' },
  recruiter: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });
export default mongoose.model('Job', jobSchema);
