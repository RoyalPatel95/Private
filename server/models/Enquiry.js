const m = require('mongoose');
module.exports = m.model('Enquiry', new m.Schema({
  product: String, name: { type: String, required: true }, email: String,
  phone: { type: String, required: true }, message: String,
  status: { type: String, enum: ['new', 'contacted', 'closed'], default: 'new' },
}, { timestamps: true }));
