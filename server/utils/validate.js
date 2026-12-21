const mongoose = require('mongoose');

const str = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const pick = (obj, keys) => keys.reduce((o, k) => (obj[k] !== undefined ? { ...o, [k]: obj[k] } : o), {});
const isId = id => mongoose.Types.ObjectId.isValid(id);
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[+\d][\d\s\-()]{6,17}$/;

module.exports = { str, pick, isId, EMAIL_RE, PHONE_RE };

// Plain-text summary of blog content (strips the simple markup the editor supports)
module.exports.excerptOf = (md, max = 160) => {
  const t = String(md || '')
    .replace(/^#{1,3}\s+/gm, '').replace(/^[-*>]\s+/gm, '').replace(/^\d+[.)]\s+/gm, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/\*\*?([^*]+)\*\*?/g, '$1')
    .replace(/\s+/g, ' ').trim();
  return t.length > max ? t.slice(0, max).replace(/\s+\S*$/, '') + '…' : t;
};
