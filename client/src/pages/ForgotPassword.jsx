import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errMsg } from '../api';
import Notice from '../components/Notice';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState({ text: '' });
  const [link, setLink] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault(); setBusy(true); setLink(''); setMsg({ text: '' });
    try {
      const r = await api.post('/auth/forgot-password', { email });
      setMsg({ text: r.data.message });
      if (r.data.resetLink) setLink(r.data.resetLink);
    } catch (err) { setMsg({ text: errMsg(err), error: true }); } finally { setBusy(false); }
  }
  return (
    <div className="form-wrap">
      <form className="panel form" onSubmit={submit}>
        <p className="eyebrow">ACCOUNT RECOVERY</p><h2>Forgot password</h2>
        <label>Registered email<input type="email" required value={email} onChange={e => setEmail(e.target.value)} /></label>
        <button className="wide" disabled={busy}>{busy ? 'Please wait…' : 'Generate reset link'}</button>
        <Notice message={msg.text} error={msg.error} />
        {link && <p className="notice">Demo mode (no email server): <Link to={new URL(link).pathname}>Click here to reset your password</Link></p>}
        <p className="muted center"><Link to="/login">← Back to login</Link></p>
      </form>
    </div>
  );
}
