const r = require('express').Router();
const Product = require('../models/Product');
const auth = require('../middleware/auth');
const { upload, uploadBuffer, cloudinary } = require('../utils/cloudinary');
const { str, isId } = require('../utils/validate');

r.get('/', async (req, res, next) => {
  try {
    // String() blocks NoSQL operator injection like ?category[$ne]=x
    const q = req.query.category ? { category: String(req.query.category) } : {};
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 100, 1), 100);
    res.set('Cache-Control', 'public, max-age=60');
    res.json(await Product.find(q).sort('-createdAt').limit(limit));
  } catch (e) { next(e); }
});

r.post('/', auth, upload.single('image'), async (req, res, next) => {
  try {
    const b = req.body || {};
    const d = {
      name: str(b.name, 120), category: str(b.category, 60), unit: str(b.unit, 10) || 'Kg',
      style: str(b.style, 80), pattern: str(b.pattern, 80), size: str(b.size, 60),
    };
    if (!d.name || !d.category) return res.status(400).json({ message: 'Name and category are required' });
    if (b.price !== undefined && b.price !== '') {
      const price = Number(b.price);
      if (!Number.isFinite(price) || price < 0) return res.status(400).json({ message: 'Invalid price' });
      d.price = price;
    }
    if (req.file) { const u = await uploadBuffer(req.file.buffer, 'products'); d.image = u.secure_url; d.imageId = u.public_id; }
    res.status(201).json(await Product.create(d));
  } catch (e) { next(e); }
});

r.put('/:id', auth, upload.single('image'), async (req, res, next) => {
  try {
    if (!isId(req.params.id)) return res.status(400).json({ message: 'Invalid id' });
    const p = await Product.findById(req.params.id);
    if (!p) return res.status(404).json({ message: 'Product not found' });
    const b = req.body || {};
    const name = str(b.name, 120), category = str(b.category, 60);
    if (!name || !category) return res.status(400).json({ message: 'Name and category are required' });
    Object.assign(p, { name, category, unit: str(b.unit, 10) || 'Kg', style: str(b.style, 80), pattern: str(b.pattern, 80), size: str(b.size, 60) });
    if (b.price === undefined || b.price === '') p.price = undefined;
    else {
      const price = Number(b.price);
      if (!Number.isFinite(price) || price < 0) return res.status(400).json({ message: 'Invalid price' });
      p.price = price;
    }
    let oldImage = null;
    if (req.file) { oldImage = p.imageId; const u = await uploadBuffer(req.file.buffer, 'products'); p.image = u.secure_url; p.imageId = u.public_id; }
    await p.save();
    if (oldImage) cloudinary.uploader.destroy(oldImage).catch(() => {});
    res.json(p);
  } catch (e) { next(e); }
});

r.delete('/:id', auth, async (req, res, next) => {
  try {
    if (!isId(req.params.id)) return res.status(400).json({ message: 'Invalid id' });
    const p = await Product.findByIdAndDelete(req.params.id);
    if (p && p.imageId) await cloudinary.uploader.destroy(p.imageId).catch(() => {});
    res.json({ ok: true });
  } catch (e) { next(e); }
});

module.exports = r;
