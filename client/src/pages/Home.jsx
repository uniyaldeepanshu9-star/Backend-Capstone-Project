import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import Notice from '../components/Notice';

export default function Home() {
  const [f, setF] = useState({ q: '', type: '', location: '', skill: '', remote: false });
  const [data, setData] = useState({ jobs: [], total: 0, page: 1, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const load = (page = 1, filters = f) => {
    setLoading(true); setError('');
    api.get('/jobs', { params: { ...filters, remote: filters.remote ? 'true' : '', page } })
      .then(r => setData(r.data))
      .catch(() => setError('Could not load jobs. Is the backend running?'))
      .finally(() => setLoading(false));
  };
  useEffect(() => { load(1); }, []);
  const set = (k, v) => setF({ ...f, [k]: v });
  const reset = () => { const e = { q: '', type: '', location: '', skill: '', remote: false }; setF(e); load(1, e); };
  return (
    <>
      <section className="hero">
        <p className="eyebrow">YOUR NEXT OPPORTUNITY STARTS HERE</p>
        <h1>Find work that moves<br /><span>your future forward.</span></h1>
        <p>Discover internships and jobs. Connect with recruiters. Take your next step.</p>
        <form className="search wrap" onSubmit={e => { e.preventDefault(); load(1); }}>
          <input placeholder="Role, company or skill…" value={f.q} onChange={e => set('q', e.target.value)} />
          <input placeholder="Location" value={f.location} onChange={e => set('location', e.target.value)} />
          <input placeholder="Skill (e.g. React)" value={f.skill} onChange={e => set('skill', e.target.value)} />
          <select value={f.type} onChange={e => set('type', e.target.value)}>
            <option value="">All types</option><option>Internship</option><option>Full-time</option><option>Part-time</option>
          </select>
          <label className="check"><input type="checkbox" checked={f.remote} onChange={e => set('remote', e.target.checked)} /> Remote only</label>
          <button>Search</button>
          <button type="button" className="secondary" onClick={reset}>Reset</button>
        </form>
      </section>
      <section>
        <div className="section-head">
          <div><p className="eyebrow">OPPORTUNITIES</p><h2>Latest openings</h2></div>
          <span className="muted">{data.total} listings</span>
        </div>
        <Notice message={error} error />
        {loading ? <div className="empty">Loading jobs…</div>
          : data.jobs.length === 0 && !error ? <div className="empty">No jobs match your search.</div>
          : <div className="job-grid">{data.jobs.map(j => (
            <article className="job-card" key={j._id}>
              <div className="job-top"><span className="tag">{j.type}</span><span className="muted">{new Date(j.createdAt).toLocaleDateString()}</span></div>
              <h3>{j.title}</h3><p className="company">{j.company}</p>
              <p className="muted">⌖ {j.location}{j.remote ? ' · Remote' : ''}</p>
              <p className="description">{j.description.slice(0, 125)}{j.description.length > 125 ? '…' : ''}</p>
              <div className="job-bottom"><b>{j.stipend || 'Pay not specified'}</b><Link to={`/jobs/${j._id}`}>View details →</Link></div>
            </article>))}</div>}
        {data.pages > 1 && (
          <div className="pager">
            <button className="secondary small" disabled={data.page <= 1} onClick={() => load(data.page - 1)}>← Prev</button>
            <span className="muted">Page {data.page} of {data.pages}</span>
            <button className="secondary small" disabled={data.page >= data.pages} onClick={() => load(data.page + 1)}>Next →</button>
          </div>)}
      </section>
    </>
  );
}
