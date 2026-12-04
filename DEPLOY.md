# Deployment guide (free tier)

Order: **MongoDB Atlas → Render (backend) → Vercel/Netlify (frontend) → update CORS.**

## 1. MongoDB Atlas
1. Create a free cluster → Database Access: create a user + password.
2. Network Access: allow `0.0.0.0/0` (needed for Render free tier).
3. Copy the connection string, e.g. `mongodb+srv://USER:PASS@cluster.mongodb.net/careerconnect`.

## 2. Backend on Render (Web Service)
- Root directory: `server` · Build: `npm install` · Start: `npm start`
- Environment variables:
  - `MONGO_URI` = Atlas string
  - `JWT_SECRET` = long random string
  - `CLIENT_URL` = your frontend URL (add after step 3; no trailing slash)
  - `DEMO_RESET_LINK` = `true` (shows reset link on screen, since there is no email server)
- Resumes are stored in MongoDB, so they are NOT lost on redeploy.
- Free Render sleeps when idle: open the API URL once before your demo.
- Seed demo data once: Render → Shell → `npm run seed` (or run `npm run seed` locally with the Atlas `MONGO_URI` in `.env`).
- Test: `https://YOUR-API.onrender.com/api/health`

## 3. Frontend on Vercel (or Netlify)
- Root directory: `client` · Framework: Vite · Build: `npm run build` · Output: `dist`
- Environment variable: `VITE_API_URL` = `https://YOUR-API.onrender.com/api`
- SPA rewrites are already included (`vercel.json`, `public/_redirects`).

## 4. Finish
Set `CLIENT_URL` on Render to the final frontend URL and redeploy backend.
Put both live links + demo credentials in your submission.
