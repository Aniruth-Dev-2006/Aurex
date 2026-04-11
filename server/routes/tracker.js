const express    = require('express');
const router     = express.Router();
const { nanoid } = require('nanoid');
const TrackLink  = require('../models/TrackLink');
const { requireAuth } = require('../middleware/auth');

// ── Helpers ───────────────────────────────────────────────────────────────────
function normalizeUrl(value) {
  const raw = String(value || '').trim();
  if (!raw) return '';
  const withProtocol = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  return withProtocol.replace(/\/+$/, '');
}

function clientIp(req) {
  const forwarded = req.headers['x-forwarded-for'];
  if (forwarded) return forwarded.split(',')[0].trim();
  return req.socket?.remoteAddress || 'unknown';
}

function trackerBase(req) {
  const explicit = normalizeUrl(process.env.TRACKER_URL);
  if (explicit && !/your-tracker\.vercel\.app/i.test(explicit)) {
    return explicit;
  }

  const clientBase = normalizeUrl(process.env.CLIENT_URL);
  if (clientBase) {
    return `${clientBase}/track`;
  }

  const proto = (req.headers['x-forwarded-proto'] || req.protocol || 'https').split(',')[0].trim();
  const host = (req.headers['x-forwarded-host'] || req.get('host') || '').split(',')[0].trim();
  if (host) {
    return `${proto}://${host}/track`;
  }

  return 'http://localhost:5173/track';
}

// ── POST /api/tracker/links  — create a new tracking link ────────────────────
router.post('/links', requireAuth, async (req, res) => {
  try {
    const { productUrl, productName, productDesc } = req.body;
    if (!productUrl) return res.status(400).json({ success: false, message: 'productUrl is required' });

    const linkId = nanoid(7); // e.g. "V7xK3Mp"
    const link = await TrackLink.create({
      linkId,
      userId:      req.user._id,
      productUrl,
      productName: productName || 'Product',
      productDesc: productDesc || '',
    });

    const trackingUrl = `${trackerBase(req)}/${linkId}`;
    res.json({ success: true, linkId, trackingUrl, link });
  } catch (err) {
    console.error('[Tracker] create link error:', err.message);
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── GET /api/tracker/links  — list all links for current user ─────────────────
router.get('/links', requireAuth, async (req, res) => {
  try {
    const links = await TrackLink.find({ userId: req.user._id })
      .select('-clickFingerprints -conversionFingerprints')
      .sort({ createdAt: -1 })
      .lean();

    const base = trackerBase(req);

    const result = links.map(l => ({
      ...l,
      totalClicks:      l.dailyStats.reduce((s, d) => s + d.clicks,      0),
      totalConversions: l.dailyStats.reduce((s, d) => s + d.conversions, 0),
      trackingUrl: `${base}/${l.linkId}`,
    }));

    res.json({ success: true, links: result });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── GET /api/tracker/analytics  — daily aggregated data for charts ─────────────
// Returns last N days of clicks + conversions (merged across all user's links)
router.get('/analytics', requireAuth, async (req, res) => {
  try {
    const days = Math.min(parseInt(req.query.days) || 30, 365);

    // Build date range  YYYY-MM-DD strings
    const dates = [];
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date();
      d.setUTCDate(d.getUTCDate() - i);
      dates.push(d.toISOString().slice(0, 10));
    }

    const links = await TrackLink.find({ userId: req.user._id })
      .select('dailyStats')
      .lean();

    // Merge all links' daily stats into a single aggregated timeline
    const merged = {};
    for (const date of dates) merged[date] = { date, clicks: 0, conversions: 0 };

    for (const link of links) {
      for (const s of link.dailyStats) {
        if (merged[s.date]) {
          merged[s.date].clicks      += s.clicks;
          merged[s.date].conversions += s.conversions;
        }
      }
    }

    const timeline = dates.map(d => merged[d]);

    // Totals
    const totals = timeline.reduce(
      (acc, d) => ({ clicks: acc.clicks + d.clicks, conversions: acc.conversions + d.conversions }),
      { clicks: 0, conversions: 0 }
    );

    res.json({ success: true, timeline, totals, days });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── Public link landing payload (records click) ──────────────────────────────
router.get('/public/:linkId', async (req, res) => {
  try {
    const link = await TrackLink.findOne({ linkId: req.params.linkId });
    if (!link) return res.status(404).json({ success: false, message: 'Link not found' });

    const ip = clientIp(req);
    await link.recordClick(ip);

    return res.json({
      success: true,
      link: {
        linkId: link.linkId,
        productName: link.productName,
        productDesc: link.productDesc,
      },
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// ── Public redirect endpoint (records conversion then redirects) ─────────────
router.get('/redirect/:linkId', async (req, res) => {
  try {
    const link = await TrackLink.findOne({ linkId: req.params.linkId });
    if (!link) return res.status(404).json({ success: false, message: 'Link not found' });

    const ip = clientIp(req);
    await link.recordConversion(ip);

    return res.redirect(302, link.productUrl);
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// ────────────────────────────────────────────────────────────────────────────────
// The routes below are called by the Tracker Vercel app (no auth — API key instead)
// ────────────────────────────────────────────────────────────────────────────────

function verifyTrackerSecret(req, res, next) {
  const secret = process.env.TRACKER_API_SECRET;
  if (!secret) return next(); // No secret configured → open (dev mode)
  const provided = req.headers['x-tracker-secret'] || req.query.secret;
  if (provided !== secret) return res.status(403).json({ success: false, message: 'Forbidden' });
  next();
}

// ── GET /api/tracker/link/:linkId  — get link metadata for tracker landing page
router.get('/link/:linkId', verifyTrackerSecret, async (req, res) => {
  try {
    const link = await TrackLink.findOne({ linkId: req.params.linkId })
      .select('productUrl productName productDesc linkId')
      .lean();
    if (!link) return res.status(404).json({ success: false, message: 'Link not found' });
    res.json({ success: true, link });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── POST /api/tracker/click/:linkId ──────────────────────────────────────────
router.post('/click/:linkId', verifyTrackerSecret, async (req, res) => {
  try {
    const link = await TrackLink.findOne({ linkId: req.params.linkId });
    if (!link) return res.status(404).json({ success: false, message: 'Link not found' });
    const ip = req.body.ip || clientIp(req);
    const result = await link.recordClick(ip);
    res.json({ success: true, ...result });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── POST /api/tracker/convert/:linkId ────────────────────────────────────────
router.post('/convert/:linkId', verifyTrackerSecret, async (req, res) => {
  try {
    const link = await TrackLink.findOne({ linkId: req.params.linkId });
    if (!link) return res.status(404).json({ success: false, message: 'Link not found' });
    const ip = req.body.ip || clientIp(req);
    const result = await link.recordConversion(ip);
    res.json({ success: true, ...result, redirectUrl: link.productUrl });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
