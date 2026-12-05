import dns from 'dns';
dns.setServers(['8.8.8.8','1.1.1.1'])
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from './models/User.js';
import Job from './models/Job.js';
import Application from './models/Application.js';
import Notification from './models/Notification.js';
import Company from './models/Company.js';
import ResumeFile from './models/ResumeFile.js';

dotenv.config();
await mongoose.connect(process.env.MONGO_URI);
await Promise.all([User.deleteMany(), Job.deleteMany(), Application.deleteMany(), Notification.deleteMany(), Company.deleteMany(), ResumeFile.deleteMany()]);

const hash = await bcrypt.hash('Password@123', 12);
const [admin, rec1, rec2, cand1, cand2] = await User.create([
  { name: 'Admin User', email: 'admin@careerconnect.com', passwordHash: hash, role: 'admin' },
  { name: 'Riya Recruiter', email: 'recruiter@careerconnect.com', passwordHash: hash, role: 'recruiter' },
  { name: 'Rahul HR', email: 'recruiter2@careerconnect.com', passwordHash: hash, role: 'recruiter' },
  { name: 'Candy Candidate', email: 'candidate@careerconnect.com', passwordHash: hash, role: 'candidate', phone: '9876543210', education: 'B.Tech CSE, 2026', skills: ['React', 'Node.js', 'MongoDB'], githubUrl: 'https://github.com/example' },
  { name: 'Sam Student', email: 'candidate2@careerconnect.com', passwordHash: hash, role: 'candidate', education: 'BCA, 2025', skills: ['HTML', 'CSS', 'JavaScript'] }
]);

const [c1, c2] = await Company.create([
  { owner: rec1._id, name: 'TechNova Pvt Ltd', website: 'https://technova.example.com', description: 'Product startup building developer tools.', verificationStatus: 'verified' },
  { owner: rec2._id, name: 'BrightSoft', description: 'IT services company.', verificationStatus: 'pending' }
]);
const in30 = new Date(Date.now() + 30 * 864e5);
const jobs = await Job.create([
  { title: 'Frontend Developer Intern', company: 'TechNova Pvt Ltd', description: 'Build React components for our dashboard and work with senior engineers on real features.', type: 'Internship', location: 'Bengaluru', remote: false, skills: ['React', 'CSS', 'JavaScript'], stipend: '₹15,000/month', deadline: in30, recruiter: rec1._id, companyRef: c1._id },
  { title: 'Backend Developer (Node.js)', company: 'TechNova Pvt Ltd', description: 'Design REST APIs, work with MongoDB and write clean, tested code.', type: 'Full-time', location: 'Remote', remote: true, skills: ['Node.js', 'Express', 'MongoDB'], stipend: '₹6–8 LPA', experience: '0-2 years', deadline: in30, recruiter: rec1._id, companyRef: c1._id },
  { title: 'UI/UX Design Intern', company: 'BrightSoft', description: 'Create wireframes and prototypes, collaborate with developers.', type: 'Internship', location: 'Pune', skills: ['Figma', 'UI Design'], stipend: '₹10,000/month', deadline: in30, recruiter: rec2._id, companyRef: c2._id },
  { title: 'Full Stack Developer', company: 'BrightSoft', description: 'Work on React + Node.js client projects end to end.', type: 'Full-time', location: 'Hyderabad', skills: ['React', 'Node.js', 'SQL'], stipend: '₹5–7 LPA', experience: '1-3 years', deadline: in30, recruiter: rec2._id, companyRef: c2._id },
  { title: 'QA Intern', company: 'BrightSoft', description: 'Manual and automated testing of web apps.', type: 'Part-time', location: 'Remote', remote: true, skills: ['Testing', 'Selenium'], stipend: '₹8,000/month', deadline: in30, recruiter: rec2._id, companyRef: c2._id }
]);
await Application.create({ job: jobs[0]._id, candidate: cand2._id, coverNote: 'I love building UIs!', status: 'Shortlisted' });
await Notification.create({ user: cand2._id, message: 'Your application for "Frontend Developer Intern" is now: Shortlisted', link: '/my-applications' });

console.log('Seed complete. All demo accounts use password: Password@123');
console.log('admin@careerconnect.com | recruiter@careerconnect.com | candidate@careerconnect.com');
await mongoose.disconnect();
