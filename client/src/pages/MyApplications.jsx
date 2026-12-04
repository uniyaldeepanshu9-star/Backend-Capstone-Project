import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';

export default function MyApplications() {
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => { api.get('/applications/mine').then(r => setApps(r.data.applications)).catch(() => {}).finally(() => setLoading(false)); }, []);
  return (
    <>
      <h1>My applications</h1>
      {loading ? <div className="empty">Loading…</div> : apps.length === 0 ? <div className="empty">You have not applied to any jobs yet. <Link to="/">Browse jobs</Link></div> :
        apps.map(a => (
          <div className="panel listing" key={a._id}>
            <div><b>{a.job ? <Link to={`/jobs/${a.job._id}`}>{a.job.title}</Link> : 'Job removed'}</b>
              <p className="muted">{a.job?.company} · Applied {new Date(a.createdAt).toLocaleDateString()}</p></div>
            <span className={`tag status-${a.status}`}>{a.status}</span>
          </div>))}
    </>
  );
}
