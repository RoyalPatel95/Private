const rateLimit = require('express-rate-limit');

const make = (windowMs, max, message) =>
  rateLimit({ windowMs, max, standardHeaders: true, legacyHeaders: false, message: { message } });

// General API traffic
exports.apiLimiter = make(15 * 60 * 1000, 300, 'Too many requests, please try again later');
// Brute-force protection for admin login
exports.loginLimiter = make(15 * 60 * 1000, 10, 'Too many login attempts, try again in 15 minutes');
// Spam protection for public enquiry form
exports.enquiryLimiter = make(60 * 60 * 1000, 10, 'Too many enquiries from this network, please call us instead');
