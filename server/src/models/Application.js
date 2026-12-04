import mongoose from 'mongoose';
const applicationSchema = new mongoose.Schema({
  job: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true },
  candidate: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  coverNote: { type: String, default: '' },
  resumeFile: { type: String, default: '' }, // snapshot of resume at time of applying
  recruiterNotes: { type: String, default: '' },
  status: { type: String, enum: ['Applied', 'Shortlisted', 'Interview', 'Rejected'], default: 'Applied' }
}, { timestamps: true });
applicationSchema.index({ job: 1, candidate: 1 }, { unique: true });
export default mongoose.model('Application', applicationSchema);
