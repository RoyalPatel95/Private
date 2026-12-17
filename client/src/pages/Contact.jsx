import { useState } from 'react';
import { api } from '../api';
import { SITE } from '../config';
export default function Contact() {
  const [f, setF] = useState({ name: '', email: '', phone: '', message: '' });
  const [msg, setMsg] = useState('');
  const set = k => e => setF({ ...f, [k]: e.target.value });
  const submit = async e => {
    e.preventDefault();
    try { await api.post('/enquiries', f); setMsg('Thanks! We will get back to you soon.'); setF({ name: '', email: '', phone: '', message: '' }); }
    catch (err) { setMsg(err.message); }
  };
  return (<div className="wrap section two"><div><h1>Contact us</h1>
    <p>{SITE.address}</p><p>{SITE.phone}</p><p>{SITE.email}</p></div>
    <form className="formbox" onSubmit={submit}>
      <input placeholder="Name" required value={f.name} onChange={set('name')} />
      <input placeholder="Email" type="email" value={f.email} onChange={set('email')} />
      <input placeholder="Phone" required value={f.phone} onChange={set('phone')} />
      <textarea placeholder="Your requirement" rows="4" value={f.message} onChange={set('message')} />
      {msg && <p className="notice">{msg}</p>}
      <button className="btn">Send message</button></form></div>);
}
