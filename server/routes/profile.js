const express = require('express');
const multer  = require('multer');
const path    = require('path');
const fs      = require('fs');
const User    = require('../models/User');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

// ─── Multer – Avatar Upload ───────────────────────────────────────────────────

const uploadsDir = path.join(__dirname, '..', 'uploads', 'avatars');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `avatar_${req.user._id}_${Date.now()}${ext}`);
  },
});

const fileFilter = (_req, file, cb) => {
  const allowed = /jpeg|jpg|png|gif|webp/;
  const isValid = allowed.test(path.extname(file.originalname).toLowerCase()) &&
                  allowed.test(file.mimetype);
  if (isValid) cb(null, true);
  else cb(new Error('Only image files are allowed (jpeg, jpg, png, gif, webp).'));
};

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB max
  fileFilter,
});

// ─── GET /api/profile ─────────────────────────────────────────────────────────
router.get('/', requireAuth, (req, res) => {
  res.json({ success: true, user: req.user.toPublic() });
});

// ─── PUT /api/profile ─────────────────────────────────────────────────────────
// Update firstName, lastName, email, workspaceName
router.put('/', requireAuth, async (req, res) => {
  try {
    const { firstName, lastName, email, workspaceName } = req.body;

    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });

    // Check email uniqueness if changed
    if (email && email.toLowerCase() !== user.email) {
      const emailTaken = await User.findOne({ email: email.toLowerCase(), _id: { $ne: user._id } });
      if (emailTaken) {
        return res.status(409).json({ success: false, message: 'Email is already in use by another account.' });
      }
      user.email = email.toLowerCase();
    }

    if (firstName  !== undefined) user.firstName     = firstName.trim();
    if (lastName   !== undefined) user.lastName      = lastName.trim();
    if (workspaceName !== undefined) user.workspaceName = workspaceName.trim();

    await user.save();
    res.json({ success: true, user: user.toPublic(), message: 'Profile updated successfully.' });
  } catch (err) {
    console.error('Profile update error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// ─── POST /api/profile/avatar ─────────────────────────────────────────────────
// Upload / replace profile picture
router.post('/avatar', requireAuth, (req, res) => {
  upload.single('avatar')(req, res, async (err) => {
    if (err) {
      return res.status(400).json({ success: false, message: err.message });
    }
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded.' });
    }

    try {
      const user = await User.findById(req.user._id);
      if (!user) return res.status(404).json({ success: false, message: 'User not found.' });

      // Delete old avatar file if it was a local upload (not a Google/URL avatar)
      if (user.avatar && user.avatar.startsWith('/uploads/')) {
        const oldPath = path.join(__dirname, '..', user.avatar);
        if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
      }

      // Save the new avatar URL (relative path served by Express static)
      user.avatar = `/uploads/avatars/${req.file.filename}`;
      await user.save();

      res.json({
        success: true,
        avatarUrl: user.avatar,
        user: user.toPublic(),
        message: 'Avatar updated successfully.',
      });
    } catch (saveErr) {
      console.error('Avatar save error:', saveErr);
      res.status(500).json({ success: false, message: 'Server error saving avatar.' });
    }
  });
});

// ─── DELETE /api/profile/avatar ──────────────────────────────────────────────
// Remove profile picture
router.delete('/avatar', requireAuth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });

    if (user.avatar && user.avatar.startsWith('/uploads/')) {
      const filePath = path.join(__dirname, '..', user.avatar);
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    }

    user.avatar = null;
    await user.save();
    res.json({ success: true, user: user.toPublic(), message: 'Avatar removed.' });
  } catch (err) {
    console.error('Delete avatar error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

module.exports = router;
