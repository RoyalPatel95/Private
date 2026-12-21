import { useState } from 'react';
import { api } from '../api';

const EMPTY = { name: '', email: '', phone: '', message: '', website: '' };

export default function EnquiryForm({ product = '', rows = 4, className = 'formbox' }) {
  const [f, setF] = useState(EMPTY);
  const [st, setSt] = useState({ busy: false, ok: false, msg: '' });
  const set = k => e => setF(p => ({ ...p, [k]: e.target.value }));

  const submit = async e => {
    e.preventDefault();
    if (st.busy) return;
    setSt({ busy: true, ok: false, msg: '' });
    try {
      await api.post('/enquiries', { ...f, product });
      setF(EMPTY);
      setSt({ busy: false, ok: true, msg: 'Thank you! Our team will call you shortly.' });
    } catch (err) {
      setSt({ busy: false, ok: false, msg: err.message });
    }
  };

  return (
    <form className={className} onSubmit={submit} noValidate={false}>
      <label>Name *<input required maxLength={80} autoComplete="name" value={f.name} onChange={set('name')} /></label>
      <label>Phone *<input required type="tel" inputMode="tel" maxLength={20} autoComplete="tel" pattern="[+\d][\d\s\-()]{6,17}" title="Enter a valid phone number" value={f.phone} onChange={set('phone')} /></label>
      <label>Email<input type="email" maxLength={120} autoComplete="email" value={f.email} onChange={set('email')} /></label>
      <label>Your requirement<textarea rows={rows} maxLength={1500} value={f.message} onChange={set('message')} placeholder="Bag type, size, quantity, printing..." /></label>
      {/* honeypot: hidden from people, bots fill it */}
      <input className="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" name="website" value={f.website} onChange={set('website')} />
      {st.msg && <p className={`notice${st.ok ? '' : ' err'}`} role="status">{st.msg}</p>}
      <button className="btn" disabled={st.busy}>{st.busy ? 'Sending…' : 'Send enquiry'}</button>
    </form>
  );
}
