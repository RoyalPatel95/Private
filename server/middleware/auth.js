const jwt = require('jsonwebtoken');
module.exports = (req, res, next) => {
  const t = (req.headers.authorization || '').replace('Bearer ', '');
  try { jwt.verify(t, process.env.JWT_SECRET); next(); }
  catch { res.status(401).json({ message: 'Please log in again' }); }
};
