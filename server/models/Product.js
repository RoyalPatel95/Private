const m = require('mongoose');
module.exports = m.model('Product', new m.Schema({
  name: { type: String, required: true }, category: { type: String, required: true },
  price: Number, unit: { type: String, default: 'Kg' },
  style: String, pattern: String, size: String, image: String, imageId: String,
}, { timestamps: true }));
