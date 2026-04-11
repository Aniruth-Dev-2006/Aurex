require('dotenv').config({ path: require('path').join(__dirname, '.env') });

const express    = require('express');
const session    = require('express-session');
const MongoStore = require('connect-mongo');
const cors       = require('cors');
const path       = require('path');

const connectDB  = require('./config/db');
const passport   = require('./config/passport');
const authRoutes      = require('./routes/auth');
const profileRoutes   = require('./routes/profile');
const instagramRoutes = require('./routes/instagram');
const imageRoutes     = require('./routes/images');
const trackerRoutes   = require('./routes/tracker');

function normalizeUrl(value) {
  const raw = (value || '').trim();
  if (!raw) return '';
  const withProtocol = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  return withProtocol.replace(/\/+$/, '');
}

const mongoUrl = process.env.MONGODB_URI;
if (!mongoUrl) {
  console.error('[Config] Missing MONGODB_URI. Set it in Railway Variables.');
  process.exit(1);
}

const clientUrl = normalizeUrl(process.env.CLIENT_URL) || 'http://localhost:5173';
const allowedOrigins = new Set([clientUrl, 'http://localhost:5173', 'https://aurexai.vercel.app']);

// ─── Connect to MongoDB ───────────────────────────────────────────────────────
connectDB();

const app = express();

// Render runs behind a reverse proxy; trust it so secure session cookies work.
app.set('trust proxy', 1);

// ─── CORS ─────────────────────────────────────────────────────────────────────
app.use(
  cors({
    origin:      (origin, callback) => {
      if (!origin) return callback(null, true);
      const normalizedOrigin = normalizeUrl(origin);
      return callback(null, allowedOrigins.has(normalizedOrigin));
    },
    credentials: true,  // Allow cookies / sessions cross-origin
  })
);

// ─── Body Parsers ─────────────────────────────────────────────────────────────
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ─── Static Files (uploaded avatars) ─────────────────────────────────────────
app.use('/uploads', (req, res, next) => {
  res.setHeader('ngrok-skip-browser-warning', 'true');
  next();
}, express.static(path.join(__dirname, 'uploads')));

// ─── Session ──────────────────────────────────────────────────────────────────
app.use(
  session({
    secret:            process.env.SESSION_SECRET || 'aurex_secret_key',
    resave:            false,
    saveUninitialized: false,
    store: MongoStore.create({
      mongoUrl,
      collectionName: 'sessions',
      ttl:         7 * 24 * 60 * 60, // 7 days
    }),
    cookie: {
      maxAge:   7 * 24 * 60 * 60 * 1000, // 7 days in ms
      httpOnly: true,
      secure:   process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    },
  })
);

// ─── Passport ────────────────────────────────────────────────────────────────
app.use(passport.initialize());
app.use(passport.session());

// ─── Routes ───────────────────────────────────────────────────────────────────
app.use('/api/auth',      authRoutes);
app.use('/api/profile',   profileRoutes);
app.use('/api/instagram', instagramRoutes);
app.use('/api/images',    imageRoutes);
app.use('/api/tracker',   trackerRoutes);

// ─── Health Check ─────────────────────────────────────────────────────────────
app.get('/api/health', (_req, res) => {
  res.json({
    success: true,
    message: 'Aurex API is running.',
    timestamp: new Date(),
    features: {
      tracker: true,
    },
  });
});

// ─── 404 Handler ──────────────────────────────────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({ success: false, message: 'Route not found.' });
});

// ─── Global Error Handler ─────────────────────────────────────────────────────
app.use((err, _req, res, _next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, message: err.message || 'Internal server error.' });
});

// ─── Start Server ─────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`\n🚀  Aurex API server running on http://localhost:${PORT}`);
  console.log(`📦  MongoDB: ${mongoUrl}`);
  console.log(`🌐  Accepting requests from: ${clientUrl}\n`);
});
