import React from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import { AuthProvider, Protected } from './auth';
import Shell from './components/Shell';
import Home from './pages/Home';
import AuthPage from './pages/AuthPage';
import JobDetails from './pages/JobDetails';
import Dashboard from './pages/Dashboard';
import JobForm from './pages/JobForm';
import Applicants from './pages/Applicants';
import MyApplications from './pages/MyApplications';
import Notifications from './pages/Notifications';
import Profile from './pages/Profile';
import Admin from './pages/Admin';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';

export default function App() {
  return (
    <AuthProvider>
      <Shell>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<AuthPage />} />
          <Route path="/register" element={<AuthPage register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password/:token" element={<ResetPassword />} />
          <Route path="/jobs/new" element={<Protected roles={['recruiter']}><JobForm /></Protected>} />
          <Route path="/jobs/:id/edit" element={<Protected roles={['recruiter', 'admin']}><JobForm /></Protected>} />
          <Route path="/jobs/:id/applicants" element={<Protected roles={['recruiter', 'admin']}><Applicants /></Protected>} />
          <Route path="/jobs/:id" element={<JobDetails />} />
          <Route path="/dashboard" element={<Protected roles={['recruiter']}><Dashboard /></Protected>} />
          <Route path="/admin" element={<Protected roles={['admin']}><Admin /></Protected>} />
          <Route path="/my-applications" element={<Protected roles={['candidate']}><MyApplications /></Protected>} />
          <Route path="/notifications" element={<Protected><Notifications /></Protected>} />
          <Route path="/profile" element={<Protected><Profile /></Protected>} />
          <Route path="*" element={<div className="panel">Page not found · <Link to="/">Go home</Link></div>} />
        </Routes>
      </Shell>
    </AuthProvider>
  );
}
