import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errMsg } from '../api';
import Notice from '../components/Notice';

export default function Dashboard() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState({ text: '' });
  const load = () => api.get('/jobs/mine/list').then(r => setJobs(r.data.jobs)).catch(e => setMsg({ text: errMsg(e), error: true })).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);
  async function remove(id) {
    if (!confirm('Delete this job listing and its applications?')) return;
    try { await api.delete(`/jobs/${id}`); setMsg({ text: 'Job deleted' }); load(); } catch (e) { setMsg({ text: errMsg(e), error: true }); }
  }
  async function toggle(j) {
    try { await api.put(`/jobs/${j._id}`, { status: j.status === 'open' ? 'closed' : 'open' }); load(); } catch (e) { setMsg({ text: errMsg(e), error: true }); }
  }
  const totalApps = jobs.reduce((s, j) => s + j.applicantCount, 0);
  return (
    <>
      <section className="section-head">
        <div><p className="eyebrow">RECRUITER WORKSPACE</p><h1>Dashboard</h1></div>
        <Link className="btn" to="/jobs/new">+ Post a job</Link>
      </section>
      <div className="stats">
        <div className="panel stat"><b>{jobs.length}</b><span className="muted">Listings</span></div>
        <div className="panel stat"><b>{jobs.filter(j => j.status === 'open').length}</b><span className="muted">Open</span></div>
        <div className="panel stat"><b>{totalApps}</b><span className="muted">Applications</span></div>
      </div>
      <Notice message={msg.text} error={msg.error} />
      <h2 className="list-title">Your job listings</h2>
      {loading ? <div className="empty">Loading…</div> : jobs.length === 0 ? <div className="empty">You have not posted any jobs yet.</div> :
        jobs.map(j => (
          <div className="panel listing" key={j._id}>
            <div><b>{j.title}</b> <span className="tag">{j.status}</span>
              <p className="muted">{j.company} · {j.location} · {j.applicantCount} applicant(s)</p></div>
            <div className="actions">
              <Link className="btn secondary small" to={`/jobs/${j._id}/applicants`}>Applicants</Link>
              <Link className="btn secondary small" to={`/jobs/${j._id}/edit`}>Edit</Link>
              <button className="secondary small" onClick={() => toggle(j)}>{j.status === 'open' ? 'Close' : 'Reopen'}</button>
              <button className="danger small" onClick={() => remove(j._id)}>Delete</button>
            </div>
          </div>))}
    </>
  );
}
