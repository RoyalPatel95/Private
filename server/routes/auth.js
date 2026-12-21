const r = require('express').Router();
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { loginLimiter } = require('../middleware/limiters');

// Constant-time comparison (hash first so lengths always match)
const safeEqual = (a, b) => {
  const h = s => crypto.createHash('sha256').update(String(s)).digest();
  return crypto.timingSafeEqual(h(a), h(b));
};

r.post('/login', loginLimiter, (req, res) => {
  const { email, password } = req.body || {};
  const ok = typeof email === 'string' && typeof password === 'string'
    && safeEqual(email.trim().toLowerCase(), (process.env.ADMIN_EMAIL || '').toLowerCase())
    && safeEqual(password, process.env.ADMIN_PASSWORD || '');
  if (!ok) return res.status(401).json({ message: 'Wrong email or password' });
  res.json({ token: jwt.sign({ role: 'admin' }, process.env.JWT_SECRET, { expiresIn: '7d' }) });
});

module.exports = r;
