import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api, { errMsg, openResume } from '../api';
import Notice from '../components/Notice';

export default function Applicants() {
  const { id } = useParams();
  const [job, setJob] = useState(null);
  const [apps, setApps] = useState([]);
  const [filter, setFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState({ text: '' });
  const load = () => api.get(`/applications/job/${id}`).then(r => { setJob(r.data.job); setApps(r.data.applications); })
    .catch(e => setMsg({ text: errMsg(e), error: true })).finally(() => setLoading(false));
  useEffect(() => { load(); }, [id]);
  async function update(appId, body) {
    try { await api.patch(`/applications/${appId}/status`, body); setMsg({ text: 'Saved' }); load(); }
    catch (e) { setMsg({ text: errMsg(e), error: true }); }
  }
  async function resume(file) { try { await openResume(file); } catch (e) { setMsg({ text: errMsg(e, 'Could not open resume'), error: true }); } }
  const shown = apps.filter(a => !filter || a.status === filter);
  return (
    <>
      <Link to="/dashboard">← Back to dashboard</Link>
      <section className="section-head"><div><p className="eyebrow">APPLICANTS</p><h1>{job?.title || 'Applicants'}</h1></div>
        <select value={filter} onChange={e => setFilter(e.target.value)}><option value="">All statuses</option><option>Applied</option><option>Shortlisted</option><option>Interview</option><option>Rejected</option></select>
      </section>
      <Notice message={msg.text} error={msg.error} />
      {loading ? <div className="empty">Loading…</div> : shown.length === 0 ? <div className="empty">No applications to show.</div> :
        shown.map(a => <ApplicantCard key={a._id} a={a} update={update} resume={resume} />)}
    </>
  );
}

function ApplicantCard({ a, update, resume }) {
  const [notes, setNotes] = useState(a.recruiterNotes || '');
  const c = a.candidate || {};
  return (
    <div className="panel applicant-card">
      <div className="listing">
        <div><b>{c.name}</b><p className="muted">{c.email}{c.phone && ` · ${c.phone}`}</p></div>
        <select value={a.status} onChange={e => update(a._id, { status: e.target.value })}>
          <option>Applied</option><option>Shortlisted</option><option>Interview</option><option>Rejected</option>
        </select>
      </div>
      <p><b>Education:</b> {c.education || '—'} · <b>Skills:</b> {(c.skills || []).join(', ') || '—'}</p>
      {c.experience && <p><b>Experience:</b> {c.experience}</p>}
      <p className="muted">{[c.githubUrl && ['GitHub', c.githubUrl], c.linkedinUrl && ['LinkedIn', c.linkedinUrl], c.portfolioUrl && ['Portfolio', c.portfolioUrl]].filter(Boolean)
        .map(([l, u]) => <a key={l} href={u} target="_blank" rel="noreferrer" style={{ marginRight: 12 }}>{l}</a>)}</p>
      {a.coverNote && <p><b>Cover note:</b> {a.coverNote}</p>}
      <div className="actions">
        {a.resumeFile && <button className="secondary small" onClick={() => resume(a.resumeFile)}>Download resume</button>}
      </div>
      <label>Recruiter notes (private)
        <textarea value={notes} onChange={e => setNotes(e.target.value)} placeholder="Add notes about this candidate…" />
      </label>
      <button className="small" onClick={() => update(a._id, { recruiterNotes: notes })}>Save notes</button>
    </div>
  );
}
