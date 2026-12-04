import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api, { errMsg } from '../api';
import { useAuth } from '../auth';
import Notice from '../components/Notice';

export default function JobDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const [job, setJob] = useState(null);
  const [note, setNote] = useState('');
  const [file, setFile] = useState(null);
  const [msg, setMsg] = useState({ text: '', error: false });
  const [loadErr, setLoadErr] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => { api.get(`/jobs/${id}`).then(r => setJob(r.data.job)).catch(e => setLoadErr(errMsg(e, 'Job not found'))); }, [id]);
  async function apply() {
    setBusy(true); setMsg({ text: '' });
    try {
      const fd = new FormData();
      fd.append('coverNote', note);
      if (file) fd.append('resume', file);
      const r = await api.post(`/applications/${id}`, fd);
      setMsg({ text: r.data.message });
    } catch (e) { setMsg({ text: errMsg(e), error: true }); } finally { setBusy(false); }
  }
  if (loadErr) return <div className="panel"><Notice message={loadErr} error /><Link to="/">← Back to jobs</Link></div>;
  if (!job) return <div className="empty">Loading job…</div>;
  const expired = job.deadline && new Date(job.deadline) < new Date();
  return (
    <div className="detail panel">
      <Link to="/">← Back to jobs</Link>
      <span className="tag">{job.type}</span>
      <h1>{job.title}</h1><h3>{job.company}</h3>
      <p className="muted">{job.location}{job.remote ? ' · Remote' : ''} · {job.stipend} · Experience: {job.experience}</p>
      {job.deadline && <p className="muted">Apply by {new Date(job.deadline).toLocaleDateString()}{expired && ' (closed)'}</p>}
      <hr /><h3>About this opportunity</h3>
      <p className="description full">{job.description}</p>
      <p><b>Skills:</b> {(job.skills || []).join(', ') || 'Not specified'}</p>
      <p><b>Recruiter:</b> {job.recruiter?.name}</p>
      {job.companyRef && (
        <div className="company-box">
          <b>About {job.companyRef.name}</b>{job.companyRef.verificationStatus === 'verified' && <span className="tag status-Shortlisted">✓ Verified</span>}
          {job.companyRef.description && <p className="muted">{job.companyRef.description}</p>}
          {job.companyRef.website && <a href={job.companyRef.website} target="_blank" rel="noreferrer">{job.companyRef.website}</a>}
        </div>)}
      {user?.role === 'candidate' ? (
        job.status !== 'open' || expired ? <p className="notice error">This listing is no longer accepting applications.</p> :
        <div className="apply-box">
          <h3>Apply for this opportunity</h3>
          <textarea placeholder="Write a short cover note (optional)" value={note} onChange={e => setNote(e.target.value)} />
          <label className="file">Resume (PDF, max 3 MB){user.resumeFile && ' — your saved resume will be used if you skip this'}
            <input type="file" accept="application/pdf" onChange={e => setFile(e.target.files[0])} /></label>
          <button onClick={apply} disabled={busy}>{busy ? 'Submitting…' : 'Submit application'}</button>
        </div>
      ) : !user ? <p><Link to="/login">Log in</Link> as a candidate to apply.</p> : null}
      <Notice message={msg.text} error={msg.error} />
    </div>
  );
}
