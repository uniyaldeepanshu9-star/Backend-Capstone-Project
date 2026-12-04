import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth';
import api from '../api';

export default function Shell({ children }) {
  const { user, logout } = useAuth();
  const [unread, setUnread] = useState(0);
  const loc = useLocation();
  const nav = useNavigate();
  useEffect(() => {
    if (user) api.get('/notifications').then(r => setUnread(r.data.unread)).catch(() => {});
    else setUnread(0);
  }, [user, loc.pathname]);
  const doLogout = () => { logout(); nav('/'); };
  return (
    <>
      <header>
        <Link className="brand" to="/">CareerConnect</Link>
        <nav>
          <Link to="/">Find Jobs</Link>
          {user?.role === 'candidate' && <Link to="/my-applications">My Applications</Link>}
          {user?.role === 'recruiter' && <Link to="/dashboard">Dashboard</Link>}
          {user?.role === 'admin' && <Link to="/admin">Admin</Link>}
          {user && <Link to="/notifications">Notifications{unread > 0 && <span className="badge">{unread}</span>}</Link>}
          {user && <Link to="/profile">Profile</Link>}
          {user ? <><span className="muted">Hi, {user.name}</span><button className="small secondary" onClick={doLogout}>Logout</button></>
            : <><Link to="/login">Login</Link><Link className="nav-cta" to="/register">Get Started</Link></>}
        </nav>
      </header>
      <main>{children}</main>
      <footer>CareerConnect · Full-Stack Web Development Capstone</footer>
    </>
  );
}
