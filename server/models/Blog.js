const m = require('mongoose');
module.exports = m.model('Blog', new m.Schema({
  title: { type: String, required: true }, slug: { type: String, unique: true },
  content: String, image: String, imageId: String,
}, { timestamps: true }));
