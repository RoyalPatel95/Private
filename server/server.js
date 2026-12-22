require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const mongoose = require('mongoose');
const { apiLimiter } = require('./middleware/limiters');

const required = ['MONGO_URI', 'JWT_SECRET', 'ADMIN_EMAIL', 'ADMIN_PASSWORD'];
const missing = required.filter(k => !process.env[k]);
if (missing.length) {
  console.error(`ERROR: missing environment variables: ${missing.join(', ')}`);
  process.exit(1);
}
if (process.env.JWT_SECRET.length < 24) {
  console.error('ERROR: JWT_SECRET must be at least 24 characters. Generate one: node -e "console.log(require(\'crypto\').randomBytes(32).toString(\'hex\'))"');
  process.exit(1);
}

const app = express();
app.set('trust proxy', 1); // required for correct client IPs (rate limiting) behind Render/Railway/Nginx
app.disable('x-powered-by');

const origins = (process.env.CLIENT_URL || '').split(',').map(s => s.trim()).filter(Boolean);
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({ origin: origins.length ? origins : '*' }));
app.use(express.json({ limit: '100kb' }));
app.use('/api', apiLimiter);

app.use(express.json({ limit: '100kb' }));
app.use('/api', apiLimiter);

// ADD THIS
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Backend is running successfully 🚀'
  });
});

// Existing health check
app.get('/api/health', (req, res) =>
  res.json({
    status: 'ok',
    db: mongoose.connection.readyState === 1 ? 'up' : 'down',
    uptime: Math.round(process.uptime())
  })
);

app.get('/api/health', (req, res) =>
  res.json({ status: 'ok', db: mongoose.connection.readyState === 1 ? 'up' : 'down', uptime: Math.round(process.uptime()) }));

app.use('/api/auth', require('./routes/auth'));
app.use('/api/products', require('./routes/products'));
app.use('/api/blogs', require('./routes/blogs'));
app.use('/api/enquiries', require('./routes/enquiries'));

app.use('/api', (req, res) => res.status(404).json({ message: 'Route not found' }));

// Central error handler: never leak internals for unexpected errors
app.use((err, req, res, next) => {
  const known = err.name === 'MulterError' || /allowed/.test(err.message || '') || err.name === 'ValidationError' || err.name === 'CastError';
  if (!known) console.error(err);
  res.status(known ? 400 : 500).json({ message: known ? err.message : 'Something went wrong on our side' });
});

const PORT = process.env.PORT || 5000;
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB connected');
    const server = app.listen(PORT, '0.0.0.0', () => console.log(`API running on port ${PORT}`));
    const shutdown = () => server.close(() => mongoose.connection.close(false).then(() => process.exit(0)));
    process.on('SIGTERM', shutdown);
    process.on('SIGINT', shutdown);
  })
  .catch(e => { console.error('Mongo error:', e.message); process.exit(1); });
