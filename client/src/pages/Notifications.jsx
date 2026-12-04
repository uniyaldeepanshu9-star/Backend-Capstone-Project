import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';

export default function Notifications() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const nav = useNavigate();
  const load = () => api.get('/notifications').then(r => setItems(r.data.notifications)).catch(() => {}).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);
  async function open(n) {
    if (!n.readAt) await api.patch(`/notifications/${n._id}/read`).catch(() => {});
    if (n.link) nav(n.link); else load();
  }
  async function readAll() { await api.patch('/notifications/read-all'); load(); }
  return (
    <>
      <section className="section-head"><h1>Notifications</h1>
        {items.some(n => !n.readAt) && <button className="secondary small" onClick={readAll}>Mark all as read</button>}</section>
      {loading ? <div className="empty">Loading…</div> : items.length === 0 ? <div className="empty">No notifications yet.</div> :
        items.map(n => (
          <div key={n._id} className={`panel notif ${n.readAt ? '' : 'unread'}`} onClick={() => open(n)}>
            <span>{n.message}</span><small className="muted">{new Date(n.createdAt).toLocaleString()}</small>
          </div>))}
    </>
  );
}
