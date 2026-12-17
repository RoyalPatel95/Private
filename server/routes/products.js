const r = require('express').Router();
const Product = require('../models/Product'), auth = require('../middleware/auth');
const { upload, uploadBuffer, cloudinary } = require('../utils/cloudinary');
r.get('/', async (req, res, next) => { try {
  const q = req.query.category ? { category: req.query.category } : {};
  res.json(await Product.find(q).sort('-createdAt').limit(Number(req.query.limit) || 100));
} catch (e) { next(e); } });
r.post('/', auth, upload.single('image'), async (req, res, next) => { try {
  const d = { ...req.body };
  if (req.file) { const u = await uploadBuffer(req.file.buffer, 'products'); d.image = u.secure_url; d.imageId = u.public_id; }
  res.status(201).json(await Product.create(d));
} catch (e) { next(e); } });
r.delete('/:id', auth, async (req, res, next) => { try {
  const p = await Product.findByIdAndDelete(req.params.id);
  if (p && p.imageId) await cloudinary.uploader.destroy(p.imageId);
  res.json({ ok: true });
} catch (e) { next(e); } });
module.exports = r;
