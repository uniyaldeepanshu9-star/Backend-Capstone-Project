# CareerConnect — Job & Internship Portal

Full-stack capstone (Project 4): React + Vite, Node.js + Express, MongoDB + Mongoose, JWT + bcrypt.

## Roles
- **Candidate:** register, profile + PDF resume, search/filter jobs, apply once per job, track status, notifications.
- **Recruiter:** company profile (separate `Company` collection, admin-verifiable), post/edit/close/delete own jobs, view applicants, shortlist/interview/reject, private notes, download resumes.
- **Admin:** stats, activate/deactivate users, verify/reject companies, remove any listing. (Admin is created by the seed script only — public registration cannot create admins.)

## Setup
Requirements: Node.js LTS and MongoDB (local or Atlas).

```bash
# Backend
cd server
npm install
cp .env.example .env        # Windows: Copy-Item .env.example .env
# edit .env: MONGO_URI and a long random JWT_SECRET
npm run seed                # creates demo users + jobs
npm run dev                 # http://localhost:5000
```
```bash
# Frontend (new terminal)
cd client
npm install
npm run dev                 # http://localhost:5173
```
Environment variables — server: `PORT`, `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`, `DEMO_RESET_LINK`; client (optional): `VITE_API_URL`.

## Demo credentials (after `npm run seed`, password for all: `Password@123`)
| Role | Email |
|---|---|
| Admin | admin@careerconnect.com |
| Recruiter | recruiter@careerconnect.com (also recruiter2@careerconnect.com) |
| Candidate | candidate@careerconnect.com (also candidate2@careerconnect.com) |

## Demo flow
1. Login as **recruiter** → Dashboard → Post a job (or Edit/Close one).
2. Login as **candidate** → Profile → upload PDF resume → open a job → Apply.
3. Recruiter → Notifications (new application) → Applicants → change status, add notes, download resume.
4. Candidate → My Applications + Notifications show the new status.
5. **Admin** → deactivate a user / remove a listing.
6. Login page → *Forgot password?* → reset link → set new password.
7. Refresh any page — data stays (stored in MongoDB).

## Database models
User, Company, Job, Application (unique job+candidate), Notification, ResumeFile (PDFs stored in MongoDB).

## API endpoints
| Method | Endpoint | Access |
|---|---|---|
| POST | /api/auth/register, /api/auth/login | Public |
| GET | /api/auth/me | Logged in |
| PUT | /api/auth/profile, /api/auth/password | Logged in |
| POST | /api/auth/resume | Logged in (PDF) |
| POST | /api/auth/forgot-password, /api/auth/reset-password/:token | Public |
| GET / PUT | /api/company/mine | Recruiter |
| GET | /api/company/:id | Public |
| GET | /api/jobs?q&type&location&skill&remote&page | Public |
| GET | /api/jobs/:id | Public |
| GET | /api/jobs/mine/list | Recruiter/Admin |
| POST | /api/jobs | Recruiter |
| PUT / DELETE | /api/jobs/:id | Owner recruiter / Admin |
| POST | /api/applications/:jobId | Candidate |
| GET | /api/applications/mine | Candidate |
| GET | /api/applications/job/:jobId | Job owner / Admin |
| PATCH | /api/applications/:id/status | Job owner / Admin |
| GET | /api/notifications | Logged in |
| PATCH | /api/notifications/:id/read, /read-all | Logged in |
| GET | /api/files/resume/:id | Owner / receiving recruiter / Admin |
| GET | /api/admin/users, /api/admin/stats | Admin |
| PATCH | /api/admin/users/:id/active | Admin |
| GET | /api/admin/companies | Admin |
| PATCH | /api/admin/companies/:id/verify | Admin |

## Security notes
bcrypt password hashing, JWT auth, backend role + ownership checks, private resume downloads, input whitelisting, rate-limited login, helmet. Never commit `.env`.
Resumes (PDF, max 3 MB) are stored in MongoDB, so they survive redeploys. Forgot-password has no email server: with `DEMO_RESET_LINK=true` the reset link is shown on screen (demo only; disable in real use).

See **DEPLOY.md** for deployment steps (Atlas + Render + Vercel).

## Live links
- Frontend: https://backend-capstone-project-six.vercel.app
- Backend API: https://careerconnect-api-nhpn.onrender.com/api/health