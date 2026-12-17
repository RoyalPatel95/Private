const r = require('express').Router();
const Enquiry = require('../models/Enquiry'), auth = require('../middleware/auth');
r.post('/', async (req, res, next) => { try {
  const { product, name, email, phone, message } = req.body;
  if (!name || !phone) return res.status(400).json({ message: 'Name and phone are required' });
  await Enquiry.create({ product, name, email, phone, message });
  res.status(201).json({ ok: true });
} catch (e) { next(e); } });
r.get('/', auth, async (req, res, next) => { try { res.json(await Enquiry.find().sort('-createdAt')); } catch (e) { next(e); } });
module.exports = r;
