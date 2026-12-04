import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api, { errMsg } from '../api';
import { useAuth } from '../auth';
import Notice from '../components/Notice';

export default function JobForm() {
  const { id } = useParams();
  const { user } = useAuth();
  const nav = useNavigate();
  const [form, setForm] = useState({ title: '', company: '', description: '', location: '', type: 'Internship', stipend: '', skills: '', experience: 'Fresher', deadline: '', remote: false, status: 'open' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (id || user.role !== 'recruiter') return;
    api.get('/company/mine').then(r => { if (r.data.company) setForm(f => ({ ...f, company: r.data.company.name })); }).catch(() => {});
  }, []);
  useEffect(() => {
    if (!id) return;
    api.get(`/jobs/${id}`).then(r => {
      const j = r.data.job;
      setForm({ ...j, skills: (j.skills || []).join(', '), deadline: j.deadline ? j.deadline.slice(0, 10) : '', stipend: j.stipend || '' });
    }).catch(e => setError(errMsg(e)));
  }, [id]);
  const set = (k, v) => setForm({ ...form, [k]: v });
  async function submit(e) {
    e.preventDefault(); setError(''); setBusy(true);
    const body = { title: form.title, company: form.company, description: form.description, location: form.location, type: form.type, stipend: form.stipend, skills: form.skills, experience: form.experience, deadline: form.deadline, remote: form.remote, status: form.status };
    try {
      if (id) await api.put(`/jobs/${id}`, body); else await api.post('/jobs', body);
      nav('/dashboard');
    } catch (err) { setError(errMsg(err)); } finally { setBusy(false); }
  }
  return (
    <form className="panel form job-form" onSubmit={submit}>
      <Link to="/dashboard">← Back to dashboard</Link>
      <h2>{id ? 'Edit opening' : 'Publish a new opening'}</h2>
      <Notice message={error} error />
      <div className="two">
        <label>Job title<input required value={form.title} onChange={e => set('title', e.target.value)} /></label>
        <label>Company<input required value={form.company} onChange={e => set('company', e.target.value)} /></label>
        <label>Location<input required value={form.location} onChange={e => set('location', e.target.value)} /></label>
        <label>Type<select value={form.type} onChange={e => set('type', e.target.value)}><option>Internship</option><option>Full-time</option><option>Part-time</option></select></label>
        <label>Stipend / salary<input value={form.stipend} onChange={e => set('stipend', e.target.value)} /></label>
        <label>Experience<input value={form.experience} onChange={e => set('experience', e.target.value)} /></label>
        <label>Skills (comma separated)<input value={form.skills} onChange={e => set('skills', e.target.value)} /></label>
        <label>Application deadline<input type="date" value={form.deadline} onChange={e => set('deadline', e.target.value)} /></label>
      </div>
      <label className="check"><input type="checkbox" checked={!!form.remote} onChange={e => set('remote', e.target.checked)} /> Remote friendly</label>
      <label>Description<textarea required value={form.description} onChange={e => set('description', e.target.value)} /></label>
      <button disabled={busy}>{busy ? 'Saving…' : id ? 'Save changes' : 'Publish job'}</button>
    </form>
  );
}
