import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errMsg } from '../api';
import { useAuth } from '../auth';
import Notice from '../components/Notice';

export default function Admin() {
  const { user: me } = useAuth();
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [msg, setMsg] = useState({ text: '' });
  const load = () => {
    api.get('/admin/stats').then(r => setStats(r.data)).catch(e => setMsg({ text: errMsg(e), error: true }));
    api.get('/admin/users').then(r => setUsers(r.data.users)).catch(() => {});
    api.get('/admin/companies').then(r => setCompanies(r.data.companies)).catch(() => {});
    api.get('/jobs/mine/list').then(r => setJobs(r.data.jobs)).catch(() => {});
  };
  useEffect(() => { load(); }, []);
  async function toggleUser(u) {
    try { const r = await api.patch(`/admin/users/${u._id}/active`); setMsg({ text: r.data.message }); load(); }
    catch (e) { setMsg({ text: errMsg(e), error: true }); }
  }
  async function verify(c, status) {
    try { const r = await api.patch(`/admin/companies/${c._id}/verify`, { status }); setMsg({ text: r.data.message }); load(); }
    catch (e) { setMsg({ text: errMsg(e), error: true }); }
  }
  async function removeJob(j) {
    if (!confirm(`Remove listing "${j.title}"?`)) return;
    try { await api.delete(`/jobs/${j._id}`); setMsg({ text: 'Listing removed' }); load(); }
    catch (e) { setMsg({ text: errMsg(e), error: true }); }
  }
  return (
    <>
      <section className="section-head"><div><p className="eyebrow">ADMIN</p><h1>Admin dashboard</h1></div></section>
      {stats && <div className="stats">
        {[['Users', stats.users], ['Candidates', stats.candidates], ['Recruiters', stats.recruiters], ['Jobs', stats.jobs], ['Applications', stats.applications]]
          .map(([l, n]) => <div className="panel stat" key={l}><b>{n}</b><span className="muted">{l}</span></div>)}
      </div>}
      <Notice message={msg.text} error={msg.error} />
      <h2 className="list-title">Users</h2>
      <div className="table-wrap"><table>
        <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th></th></tr></thead>
        <tbody>{users.map(u => (
          <tr key={u._id}><td>{u.name}</td><td>{u.email}</td><td><span className="tag">{u.role}</span></td>
            <td>{u.isActive ? 'Active' : 'Deactivated'}</td>
            <td>{u._id !== me.id && <button className={u.isActive ? 'danger small' : 'secondary small'} onClick={() => toggleUser(u)}>{u.isActive ? 'Deactivate' : 'Activate'}</button>}</td></tr>))}
        </tbody></table></div>
      <h2 className="list-title">Companies</h2>
      <div className="table-wrap"><table>
        <thead><tr><th>Company</th><th>Owner</th><th>Status</th><th></th></tr></thead>
        <tbody>{companies.length === 0 ? <tr><td colSpan="4">No companies yet.</td></tr> : companies.map(c => (
          <tr key={c._id}><td>{c.name}</td><td>{c.owner?.email}</td><td><span className={`tag status-${c.verificationStatus}`}>{c.verificationStatus}</span></td>
            <td><div className="actions">
              {c.verificationStatus !== 'verified' && <button className="small" onClick={() => verify(c, 'verified')}>Verify</button>}
              {c.verificationStatus !== 'rejected' && <button className="danger small" onClick={() => verify(c, 'rejected')}>Reject</button>}
            </div></td></tr>))}
        </tbody></table></div>
      <h2 className="list-title">All job listings</h2>
      <div className="table-wrap"><table>
        <thead><tr><th>Title</th><th>Company</th><th>Recruiter</th><th>Status</th><th></th></tr></thead>
        <tbody>{jobs.map(j => (
          <tr key={j._id}><td><Link to={`/jobs/${j._id}`}>{j.title}</Link></td><td>{j.company}</td><td>{j.recruiter?.name}</td><td>{j.status}</td>
            <td><button className="danger small" onClick={() => removeJob(j)}>Remove</button></td></tr>))}
        </tbody></table></div>
    </>
  );
}
