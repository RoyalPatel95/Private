const r = require('express').Router();
const Blog = require('../models/Blog'), auth = require('../middleware/auth');
const { upload, uploadBuffer, cloudinary } = require('../utils/cloudinary');
const slugify = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
r.get('/', async (req, res, next) => { try { res.json(await Blog.find().sort('-createdAt')); } catch (e) { next(e); } });
r.get('/:slug', async (req, res, next) => { try {
  const b = await Blog.findOne({ slug: req.params.slug });
  b ? res.json(b) : res.status(404).json({ message: 'Blog not found' });
} catch (e) { next(e); } });
r.post('/', auth, upload.single('image'), async (req, res, next) => { try {
  const d = { ...req.body, slug: slugify(req.body.title || '') + '-' + Date.now().toString(36) };
  if (req.file) { const u = await uploadBuffer(req.file.buffer, 'blogs'); d.image = u.secure_url; d.imageId = u.public_id; }
  res.status(201).json(await Blog.create(d));
} catch (e) { next(e); } });
r.delete('/:id', auth, async (req, res, next) => { try {
  const b = await Blog.findByIdAndDelete(req.params.id);
  if (b && b.imageId) await cloudinary.uploader.destroy(b.imageId);
  res.json({ ok: true });
} catch (e) { next(e); } });
module.exports = r;
