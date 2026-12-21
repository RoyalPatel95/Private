const r = require('express').Router();
const Enquiry = require('../models/Enquiry');
const auth = require('../middleware/auth');
const { enquiryLimiter } = require('../middleware/limiters');
const { str, isId, EMAIL_RE, PHONE_RE } = require('../utils/validate');

r.post('/', enquiryLimiter, async (req, res, next) => {
  try {
    const b = req.body || {};
    if (b.website) return res.status(201).json({ ok: true }); // honeypot: bots fill hidden field
    const d = {
      name: str(b.name, 80), email: str(b.email, 120), phone: str(b.phone, 20),
      product: str(b.product, 120), message: str(b.message, 1500),
    };
    if (!d.name || !d.phone) return res.status(400).json({ message: 'Name and phone are required' });
    if (!PHONE_RE.test(d.phone)) return res.status(400).json({ message: 'Please enter a valid phone number' });
    if (d.email && !EMAIL_RE.test(d.email)) return res.status(400).json({ message: 'Please enter a valid email' });
    await Enquiry.create(d);
    res.status(201).json({ ok: true });
  } catch (e) { next(e); }
});

r.get('/', auth, async (req, res, next) => {
  try { res.json(await Enquiry.find().sort('-createdAt').limit(500)); } catch (e) { next(e); }
});

r.patch('/:id', auth, async (req, res, next) => {
  try {
    if (!isId(req.params.id)) return res.status(400).json({ message: 'Invalid id' });
    const status = str((req.body || {}).status, 20);
    if (!['new', 'contacted', 'closed'].includes(status)) return res.status(400).json({ message: 'Invalid status' });
    const e = await Enquiry.findByIdAndUpdate(req.params.id, { status }, { new: true });
    e ? res.json(e) : res.status(404).json({ message: 'Enquiry not found' });
  } catch (e) { next(e); }
});

r.delete('/:id', auth, async (req, res, next) => {
  try {
    if (!isId(req.params.id)) return res.status(400).json({ message: 'Invalid id' });
    await Enquiry.findByIdAndDelete(req.params.id);
    res.json({ ok: true });
  } catch (e) { next(e); }
});

module.exports = r;
