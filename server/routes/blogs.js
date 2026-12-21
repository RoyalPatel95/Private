const r = require('express').Router();
const Blog = require('../models/Blog');
const auth = require('../middleware/auth');
const { upload, uploadBuffer, cloudinary } = require('../utils/cloudinary');
const { str, isId, excerptOf } = require('../utils/validate');

const slugify = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || 'post';

r.get('/', async (req, res, next) => {
  try {
    res.set('Cache-Control', 'public, max-age=60');
    res.json(await Blog.find().sort('-createdAt').select('-content').limit(100));
  } catch (e) { next(e); }
});

r.get('/:slug', async (req, res, next) => {
  try {
    const b = await Blog.findOne({ slug: String(req.params.slug) });
    b ? res.json(b) : res.status(404).json({ message: 'Blog not found' });
  } catch (e) { next(e); }
});

r.post('/', auth, upload.single('image'), async (req, res, next) => {
  try {
    const title = str((req.body || {}).title, 160);
    if (!title) return res.status(400).json({ message: 'Title is required' });
    const content = str((req.body || {}).content, 20000);
    const d = { title, content, excerpt: excerptOf(content), slug: slugify(title) + '-' + Date.now().toString(36) };
    if (req.file) { const u = await uploadBuffer(req.file.buffer, 'blogs'); d.image = u.secure_url; d.imageId = u.public_id; }
    res.status(201).json(await Blog.create(d));
  } catch (e) { next(e); }
});

r.put('/:id', auth, upload.single('image'), async (req, res, next) => {
  try {
    if (!isId(req.params.id)) return res.status(400).json({ message: 'Invalid id' });
    const b = await Blog.findById(req.params.id);
    if (!b) return res.status(404).json({ message: 'Blog not found' });
    const title = str((req.body || {}).title, 160);
    if (!title) return res.status(400).json({ message: 'Title is required' });
    b.title = title; b.content = str((req.body || {}).content, 20000); b.excerpt = excerptOf(b.content); // slug stays stable so links keep working
    let oldImage = null;
    if (req.file) { oldImage = b.imageId; const u = await uploadBuffer(req.file.buffer, 'blogs'); b.image = u.secure_url; b.imageId = u.public_id; }
    await b.save();
    if (oldImage) cloudinary.uploader.destroy(oldImage).catch(() => {});
    res.json(b);
  } catch (e) { next(e); }
});

r.delete('/:id', auth, async (req, res, next) => {
  try {
    if (!isId(req.params.id)) return res.status(400).json({ message: 'Invalid id' });
    const b = await Blog.findByIdAndDelete(req.params.id);
    if (b && b.imageId) await cloudinary.uploader.destroy(b.imageId).catch(() => {});
    res.json({ ok: true });
  } catch (e) { next(e); }
});

module.exports = r;
