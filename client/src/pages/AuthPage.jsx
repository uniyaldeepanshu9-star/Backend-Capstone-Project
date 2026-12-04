import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api, { errMsg } from '../api';
import { useAuth } from '../auth';
import Notice from '../components/Notice';

export default function AuthPage({ register }) {
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'candidate' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const { login } = useAuth();
  const nav = useNavigate();
  const change = e => setForm({ ...form, [e.target.name]: e.target.value });
  async function submit(e) {
    e.preventDefault(); setError(''); setBusy(true);
    try {
      const r = await api.post(`/auth/${register ? 'register' : 'login'}`, form);
      login(r.data);
      const role = r.data.user.role;
      nav(role === 'admin' ? '/admin' : role === 'recruiter' ? '/dashboard' : '/');
    } catch (err) { setError(errMsg(err)); } finally { setBusy(false); }
  }
  return (
    <div className="form-wrap">
      <form className="panel form" onSubmit={submit}>
        <p className="eyebrow">{register ? 'CREATE YOUR ACCOUNT' : 'WELCOME BACK'}</p>
        <h2>{register ? 'Join CareerConnect' : 'Log in'}</h2>
        <Notice message={error} error />
        {register && <label>Full name<input name="name" value={form.name} onChange={change} required /></label>}
        <label>Email<input type="email" name="email" value={form.email} onChange={change} required /></label>
        <label>Password<input type="password" name="password" minLength="8" value={form.password} onChange={change} required /></label>
        {register && <label>Account type
          <select name="role" value={form.role} onChange={change}>
            <option value="candidate">Candidate / Student</option>
            <option value="recruiter">Employer / Recruiter</option>
          </select></label>}
        {!register && <p className="muted"><Link to="/forgot-password">Forgot password?</Link></p>}
        <button className="wide" disabled={busy}>{busy ? 'Please wait…' : register ? 'Create account' : 'Login'}</button>
        <p className="muted center">{register ? 'Already registered?' : 'New to CareerConnect?'} <Link to={register ? '/login' : '/register'}>{register ? 'Login' : 'Create an account'}</Link></p>
      </form>
    </div>
  );
}
