'use strict';
require('dotenv').config();

const express = require('express');
const session = require('express-session');
const helmet  = require('helmet');
const path    = require('path');

// Keep server alive on unexpected errors
process.on('uncaughtException',  (err)    => console.error('[SERVER] uncaughtException:', err.message));
process.on('unhandledRejection', (reason) => console.error('[SERVER] unhandledRejection:', reason));

// Save DB on Ctrl+C
process.on('SIGINT', () => {
  try { require('./db/db').persistDb(); } catch(e) {}
  process.exit(0);
});

const { checkSessionTimeout } = require('./middleware/auth');
const authRoutes      = require('./routes/auth');
const inventoryRoutes = require('./routes/inventory');
const salesRoutes     = require('./routes/sales');
const aiRoutes        = require('./routes/ai');

const app  = express();
const PORT = parseInt(process.env.PORT) || 3000;
const MODE = (process.env.NETWORK_MODE || 'local').toLowerCase();

app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc:     ["'self'", "'unsafe-inline'", "cdnjs.cloudflare.com"],
      scriptSrcAttr: ["'unsafe-inline'"],
      styleSrc:   ["'self'", "'unsafe-inline'", "fonts.googleapis.com", "fonts.gstatic.com"],
      fontSrc:    ["'self'", "fonts.googleapis.com", "fonts.gstatic.com", "data:"],
      imgSrc:     ["'self'", "data:"],
      connectSrc: ["'self'"],
    }
  },
  crossOriginEmbedderPolicy: false
}));

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

// Plain MemoryStore — correct for a 2-3 user local shop
app.use(session({
  secret:            process.env.SESSION_SECRET || 'vastralaya_fallback_secret',
  resave:            false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    secure:   false,
    sameSite: 'lax',
    maxAge:   (parseInt(process.env.SESSION_TIMEOUT_MINUTES) || 120) * 60 * 1000
  }
}));

app.use(checkSessionTimeout);

app.use('/api/auth',      authRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/sales',     salesRoutes);
app.use('/api/ai',        aiRoutes);

app.get('/login', (req, res) => {
  if (req.session && req.session.user) return res.redirect('/');
  res.sendFile(path.join(__dirname, 'public', 'login.html'));
});

app.use((req, res, next) => {
  if (req.path === '/login' || req.path.startsWith('/api/')) return next();
  if (!req.session || !req.session.user) return res.redirect('/login');
  next();
});

app.use(express.static(path.join(__dirname, 'public')));

app.get('/', (req, res) => {
  if (!req.session || !req.session.user) return res.redirect('/login');
  res.sendFile(path.join(__dirname, 'public', 'app.html'));
});

app.use((err, req, res, next) => { // eslint-disable-line no-unused-vars
  console.error('[SERVER] Error:', err.message);
  if (!res.headersSent) res.status(500).json({ error: 'Internal server error.' });
});

app.use((req, res) => res.status(404).json({ error: 'Not found' }));

const host = MODE === 'lan' ? '0.0.0.0' : '127.0.0.1';
app.listen(PORT, host, () => {
  console.log('');
  console.log('  ╔══════════════════════════════════════════╗');
  console.log('  ║   🪡  VASTRALAYA v5.3 — RUNNING           ║');
  console.log('  ╠══════════════════════════════════════════╣');
  console.log(`  ║   Open: http://localhost:${PORT}             ║`);
  console.log('  ╠══════════════════════════════════════════╣');
  console.log('  ║   Admin: admin / vastralaya123           ║');
  console.log('  ║   Staff: staff / staff123                ║');
  console.log('  ╚══════════════════════════════════════════╝');
  console.log('');
});
