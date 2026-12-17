const BASE = import.meta.env.VITE_API_URL || '/api';
async function req(path, opts = {}) {
  const headers = { ...(opts.headers || {}) };
  const t = localStorage.getItem('token');
  if (t) headers.Authorization = 'Bearer ' + t;
  let body = opts.body;
  if (body && !(body instanceof FormData)) { headers['Content-Type'] = 'application/json'; body = JSON.stringify(body); }
  const r = await fetch(BASE + path, { ...opts, headers, body });
  const isJson = (r.headers.get('content-type') || '').includes('application/json');
  if (!isJson) throw new Error('API se JSON nahi mila. VITE_API_URL ya rewrite rule check karo.');
  const d = await r.json();
  if (!r.ok) throw new Error(d.message || 'Request failed');
  return d;
}
export const api = {
  get: p => req(p),
  post: (p, b) => req(p, { method: 'POST', body: b }),
  del: p => req(p, { method: 'DELETE' }),
};
