const express = require('express');
const router  = express.Router();
const multer  = require('multer');
const path    = require('path');
const fs      = require('fs');

const GRAPH = 'https://graph.facebook.com/v21.0';

// The Facebook Page Token + Page ID are used to look up the linked
// Instagram Business Account ID. Cache it so we only call the API once.
let cachedIgUserId = null;

async function getIgUserId() {
  if (cachedIgUserId) return cachedIgUserId;

  const token  = process.env.FACEBOOK_PAGE_TOKEN;
  const pageId = process.env.FACEBOOK_PAGE_ID;
  if (!token)  throw new Error('FACEBOOK_PAGE_TOKEN not set in server .env');
  if (!pageId) throw new Error('FACEBOOK_PAGE_ID not set in server .env');

  const res  = await fetch(`${GRAPH}/${pageId}?fields=instagram_business_account&access_token=${token}`);
  const data = await res.json();

  if (data.error) throw new Error(`Meta API: ${data.error.message}`);
  if (!data.instagram_business_account?.id) {
    throw new Error(
      'No Instagram Business Account is linked to this Facebook Page. ' +
      'In Instagram app: Settings → Account type → Switch to Professional, ' +
      'then link it to your Facebook Page.'
    );
  }

  cachedIgUserId = data.instagram_business_account.id;
  console.log(`[Instagram] Resolved IG Business Account ID: ${cachedIgUserId}`);
  return cachedIgUserId;
}

// ── Disk storage — save uploaded images to /uploads ──────────────────────────
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, '../uploads')),
  filename:    (req, file, cb) => cb(null, `ig_${Date.now()}${path.extname(file.originalname || '.jpg')}`),
});
const upload = multer({
  storage,
  limits: { fileSize: 8 * 1024 * 1024 }, // 8 MB max
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.startsWith('image/')) return cb(new Error('Only image files are allowed'));
    cb(null, true);
  },
});



// ── GET /api/instagram/status ─────────────────────────────────────────────────
router.get('/status', async (req, res) => {
  if (!process.env.FACEBOOK_PAGE_TOKEN) return res.json({ connected: false, reason: 'No token configured' });
  try {
    const igUserId = await getIgUserId();
    res.json({ connected: true, igUserId });
  } catch (err) {
    res.json({ connected: false, reason: err.message });
  }
});

// ── POST /api/instagram/publish ───────────────────────────────────────────────
// Accepts: multipart form — field "image" (file) + "caption" (string) + "platform" (string)
router.post('/publish', upload.single('image'), async (req, res) => {
  const token = process.env.FACEBOOK_PAGE_TOKEN;
  if (!token) {
    return res.status(400).json({ success: false, message: 'FACEBOOK_PAGE_TOKEN not configured in server .env' });
  }

  let uploadedFile = null;
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No image provided' });
    }

    uploadedFile = req.file;
    const caption    = req.body.caption    || '';
    const serverUrl  = process.env.SERVER_URL || 'http://localhost:3000';

    // Append ngrok bypass query param so Instagram can fetch without the warning page
    const isNgrok   = serverUrl.includes('ngrok');
    const publicUrl = `${serverUrl}/uploads/${uploadedFile.filename}${isNgrok ? '?ngrok-skip-browser-warning=true' : ''}`;

    if (serverUrl.includes('localhost') || serverUrl.includes('127.0.0.1')) {
      console.warn('[Instagram] ⚠️  SERVER_URL is localhost — Instagram cannot reach this image URL. Run ngrok and set SERVER_URL to the ngrok HTTPS URL.');
    }

    const igUserId = await getIgUserId();

    // ── Step 1: Create media container ──────────────────────────────────────
    console.log(`[Instagram] Creating media container for IG user ${igUserId}`);
    const createRes  = await fetch(`${GRAPH}/${igUserId}/media`, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ image_url: publicUrl, caption, access_token: token }),
    });
    const createData = await createRes.json();
    if (createData.error) throw new Error(`Container error: ${createData.error.message}`);

    const containerId = createData.id;
    console.log(`[Instagram] Container created: ${containerId} — waiting for FINISHED status...`);

    // ── Step 2: Poll until container status is FINISHED (up to 30s) ─────────
    let status = '';
    for (let i = 0; i < 15; i++) {
      await new Promise(r => setTimeout(r, 2000));
      const pollRes  = await fetch(`${GRAPH}/${containerId}?fields=status_code&access_token=${token}`);
      const pollData = await pollRes.json();
      status = pollData.status_code;
      console.log(`[Instagram] Container status: ${status}`);
      if (status === 'FINISHED') break;
      if (status === 'ERROR') throw new Error('Instagram rejected the media container (ERROR status). Check image format/size.');
    }
    if (status !== 'FINISHED') throw new Error(`Container not ready after 30s (status: ${status})`);

    // ── Step 3: Publish container ────────────────────────────────────────────
    const publishRes  = await fetch(`${GRAPH}/${igUserId}/media_publish`, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ creation_id: containerId, access_token: token }),
    });
    const publishData = await publishRes.json();
    if (publishData.error) throw new Error(`Publish error: ${publishData.error.message}`);

    console.log(`[Instagram] Published successfully! Post ID: ${publishData.id}`);

    // Clean up the temp file after 60 s
    setTimeout(() => {
      if (uploadedFile) fs.unlink(uploadedFile.path, () => {});
    }, 60_000);

    res.json({
      success: true,
      postId:  publishData.id,
      message: 'Published to Instagram successfully!',
    });

  } catch (err) {
    console.error('[Instagram] Publish failed:', err.message);
    // Clean up failed upload immediately
    if (uploadedFile) fs.unlink(uploadedFile.path, () => {});
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
