import React, { useEffect, useState } from 'react';
import api, { errMsg, openResume } from '../api';
import { useAuth } from '../auth';
import Notice from '../components/Notice';

export default function Profile() {
  const { user, setUser } = useAuth();
  const isCand = user.role === 'candidate', isRec = user.role === 'recruiter';
  const [f, setF] = useState({ ...user, skills: (user.skills || []).join(', ') });
  const [msg, setMsg] = useState({ text: '' });
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '' });
  const [pwMsg, setPwMsg] = useState({ text: '' });
  const [file, setFile] = useState(null);
  const set = (k, v) => setF({ ...f, [k]: v });
  const [co, setCo] = useState({ name: '', description: '', website: '', logoUrl: '' });
  const [coStatus, setCoStatus] = useState('');
  const [coMsg, setCoMsg] = useState({ text: '' });
  useEffect(() => {
    if (!isRec) return;
    api.get('/company/mine').then(r => { if (r.data.company) { setCo({ name: '', description: '', website: '', logoUrl: '', ...r.data.company }); setCoStatus(r.data.company.verificationStatus); } }).catch(() => {});
  }, []);
  async function saveCompany(e) {
    e.preventDefault();
    try { const r = await api.put('/company/mine', co); setCoStatus(r.data.company.verificationStatus); setCoMsg({ text: r.data.message }); }
    catch (err) { setCoMsg({ text: errMsg(err), error: true }); }
  }

  async function save(e) {
    e.preventDefault();
    try { const r = await api.put('/auth/profile', f); setUser(r.data.user); setMsg({ text: 'Profile saved' }); }
    catch (err) { setMsg({ text: errMsg(err), error: true }); }
  }
  async function upload() {
    if (!file) return setMsg({ text: 'Choose a PDF first', error: true });
    try { const fd = new FormData(); fd.append('resume', file); const r = await api.post('/auth/resume', fd); setUser(r.data.user); setFile(null); setMsg({ text: 'Resume uploaded' }); }
    catch (err) { setMsg({ text: errMsg(err), error: true }); }
  }
  async function changePw(e) {
    e.preventDefault();
    try { const r = await api.put('/auth/password', pw); setPw({ currentPassword: '', newPassword: '' }); setPwMsg({ text: r.data.message }); }
    catch (err) { setPwMsg({ text: errMsg(err), error: true }); }
  }
  return (
    <>
      <h1>My profile</h1>
      <form className="panel form" onSubmit={save}>
        <h2>Personal details</h2>
        <div className="two">
          <label>Full name<input required value={f.name || ''} onChange={e => set('name', e.target.value)} /></label>
          <label>Email<input value={user.email} disabled /></label>
          <label>Phone<input value={f.phone || ''} onChange={e => set('phone', e.target.value)} /></label>
          {isCand && <label>Education<input value={f.education || ''} onChange={e => set('education', e.target.value)} /></label>}
          {isCand && <label>Skills (comma separated)<input value={f.skills} onChange={e => set('skills', e.target.value)} /></label>}
          {isCand && <label>Experience<input value={f.experience || ''} onChange={e => set('experience', e.target.value)} /></label>}
          {isCand && <label>GitHub URL<input value={f.githubUrl || ''} onChange={e => set('githubUrl', e.target.value)} /></label>}
          {isCand && <label>LinkedIn URL<input value={f.linkedinUrl || ''} onChange={e => set('linkedinUrl', e.target.value)} /></label>}
          {isCand && <label>Portfolio URL<input value={f.portfolioUrl || ''} onChange={e => set('portfolioUrl', e.target.value)} /></label>}
        </div>
        <button>Save profile</button>
        <Notice message={msg.text} error={msg.error} />
      </form>

      {isRec && (
        <form className="panel form" onSubmit={saveCompany}>
          <h2>Company profile {coStatus && <span className={`tag status-${coStatus}`}>{coStatus}</span>}</h2>
          <div className="two">
            <label>Company name<input required value={co.name} onChange={e => setCo({ ...co, name: e.target.value })} /></label>
            <label>Website<input value={co.website} onChange={e => setCo({ ...co, website: e.target.value })} /></label>
            <label>Logo URL<input value={co.logoUrl} onChange={e => setCo({ ...co, logoUrl: e.target.value })} /></label>
          </div>
          <label>Description<textarea value={co.description} onChange={e => setCo({ ...co, description: e.target.value })} /></label>
          <button>Save company</button>
          <Notice message={coMsg.text} error={coMsg.error} />
        </form>)}

      {isCand && (
        <div className="panel form">
          <h2>Resume</h2>
          <p className="muted">{user.resumeFile ? 'A resume is saved on your profile.' : 'No resume uploaded yet.'}</p>
          <input type="file" accept="application/pdf" onChange={e => setFile(e.target.files[0])} />
          <div className="actions">
            <button type="button" onClick={upload}>Upload PDF</button>
            {user.resumeFile && <button type="button" className="secondary" onClick={() => openResume(user.resumeFile).catch(() => setMsg({ text: 'Could not open resume', error: true }))}>Download current</button>}
          </div>
        </div>)}

      <form className="panel form" onSubmit={changePw}>
        <h2>Change password</h2>
        <label>Current password<input type="password" required value={pw.currentPassword} onChange={e => setPw({ ...pw, currentPassword: e.target.value })} /></label>
        <label>New password<input type="password" minLength="8" required value={pw.newPassword} onChange={e => setPw({ ...pw, newPassword: e.target.value })} /></label>
        <button>Change password</button>
        <Notice message={pwMsg.text} error={pwMsg.error} />
      </form>
    </>
  );
}
