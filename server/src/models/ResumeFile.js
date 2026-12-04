import mongoose from 'mongoose';
// Resumes are stored in MongoDB so they survive redeploys on hosts with ephemeral disks (e.g. Render)
const resumeSchema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  filename: { type: String, default: 'resume.pdf' },
  contentType: { type: String, default: 'application/pdf' },
  data: { type: Buffer, required: true }
}, { timestamps: true });
export default mongoose.model('ResumeFile', resumeSchema);
