const BASE = import.meta.env.VITE_API_URL || '/api';
const TIMEOUT_MS = 15000;

async function req(path, opts = {}) {
  const headers = { ...(opts.headers || {}) };
  const token = localStorage.getItem('token');
  if (token) headers.Authorization = 'Bearer ' + token;
  let body = opts.body;
  if (body && !(body instanceof FormData)) { headers['Content-Type'] = 'application/json'; body = JSON.stringify(body); }

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  let r;
  try {
    r = await fetch(BASE + path, { ...opts, headers, body, signal: ctrl.signal });
  } catch (e) {
    throw new Error(e.name === 'AbortError' ? 'Server is taking too long. Please try again.' : 'Network problem. Please check your connection.');
  } finally { clearTimeout(timer); }

  const isJson = (r.headers.get('content-type') || '').includes('application/json');
  if (!isJson) throw new Error('Server returned an unexpected response. Check VITE_API_URL and your hosting rewrite rules.');
  const d = await r.json();
  if (r.status === 401 && token) {
    localStorage.removeItem('token');
    window.dispatchEvent(new Event('auth:expired'));
  }
  if (!r.ok) throw new Error(d.message || 'Request failed');
  return d;
}

export const api = {
  get: p => req(p),
  post: (p, b) => req(p, { method: 'POST', body: b }),
  put: (p, b) => req(p, { method: 'PUT', body: b }),
  patch: (p, b) => req(p, { method: 'PATCH', body: b }),
  del: p => req(p, { method: 'DELETE' }),
};
