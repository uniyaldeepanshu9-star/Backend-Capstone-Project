import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api, { errMsg } from '../api';
import Notice from '../components/Notice';

export default function ResetPassword() {
  const { token } = useParams();
  const nav = useNavigate();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [msg, setMsg] = useState({ text: '' });
  async function submit(e) {
    e.preventDefault();
    if (password !== confirm) return setMsg({ text: 'Passwords do not match', error: true });
    try {
      const r = await api.post(`/auth/reset-password/${token}`, { password });
      setMsg({ text: r.data.message });
      setTimeout(() => nav('/login'), 1500);
    } catch (err) { setMsg({ text: errMsg(err), error: true }); }
  }
  return (
    <div className="form-wrap">
      <form className="panel form" onSubmit={submit}>
        <p className="eyebrow">ACCOUNT RECOVERY</p><h2>Set a new password</h2>
        <label>New password<input type="password" minLength="8" required value={password} onChange={e => setPassword(e.target.value)} /></label>
        <label>Confirm password<input type="password" minLength="8" required value={confirm} onChange={e => setConfirm(e.target.value)} /></label>
        <button className="wide">Reset password</button>
        <Notice message={msg.text} error={msg.error} />
        <p className="muted center"><Link to="/login">← Back to login</Link></p>
      </form>
    </div>
  );
}
