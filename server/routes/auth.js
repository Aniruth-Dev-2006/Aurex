const express = require('express');
const passport = require('passport');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

function normalizeUrl(value) {
  const raw = (value || '').trim();
  if (!raw) return '';
  const withProtocol = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  return withProtocol.replace(/\/+$/, '');
}

const clientUrl = normalizeUrl(process.env.CLIENT_URL) || 'http://localhost:5173';

const hasGoogleOAuth = () => {
  const hasClientCreds = Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
  const hasCallback = Boolean(
    (process.env.CLIENT_URL || '').trim()
    || (process.env.GOOGLE_CALLBACK_URL || '').trim()
    || (process.env.SERVER_URL || '').trim()
  );
  return hasClientCreds && hasCallback;
};

// ─── POST /api/auth/signup ────────────────────────────────────────────────────
router.post('/signup', async (req, res) => {
  try {
    const { firstName, lastName, email, password, workspaceName } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters.' });
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ success: false, message: 'An account with this email already exists.' });
    }

    const user = await User.create({
      firstName:     firstName || '',
      lastName:      lastName  || '',
      email:         email.toLowerCase(),
      password,
      workspaceName: workspaceName || '',
      authMethod:   'local',
    });

    // Auto-login after signup
    req.login(user, (err) => {
      if (err) return res.status(500).json({ success: false, message: 'Login after signup failed.' });
      return res.status(201).json({ success: true, user: user.toPublic() });
    });
  } catch (err) {
    console.error('Signup error:', err);
    res.status(500).json({ success: false, message: 'Server error during signup.' });
  }
});

// ─── POST /api/auth/login ─────────────────────────────────────────────────────
router.post('/login', (req, res, next) => {
  passport.authenticate('local', (err, user, info) => {
    if (err) return next(err);
    if (!user) {
      return res.status(401).json({ success: false, message: info?.message || 'Invalid credentials.' });
    }
    req.login(user, (loginErr) => {
      if (loginErr) return next(loginErr);
      return res.json({ success: true, user: user.toPublic() });
    });
  })(req, res, next);
});

// ─── POST /api/auth/logout ────────────────────────────────────────────────────
router.post('/logout', (req, res, next) => {
  req.logout((err) => {
    if (err) return next(err);
    req.session.destroy(() => {
      res.clearCookie('connect.sid');
      res.json({ success: true, message: 'Logged out successfully.' });
    });
  });
});

// ─── GET /api/auth/me ─────────────────────────────────────────────────────────
// Returns the currently authenticated user (used on app load)
router.get('/me', requireAuth, (req, res) => {
  res.json({ success: true, user: req.user.toPublic() });
});

// ─── Google OAuth: Initiate ───────────────────────────────────────────────────
router.get('/google', (req, res, next) => {
  if (!hasGoogleOAuth()) {
    return res.status(503).json({
      success: false,
      message: 'Google OAuth is not configured on this deployment.',
    });
  }
  return passport.authenticate('google', { scope: ['profile', 'email'] })(req, res, next);
});

// ─── Google OAuth: Callback ───────────────────────────────────────────────────
router.get('/google/callback', (req, res, next) => {
  if (!hasGoogleOAuth()) {
    return res.status(503).json({
      success: false,
      message: 'Google OAuth is not configured on this deployment.',
    });
  }

  return passport.authenticate('google', {
    failureRedirect: `${clientUrl}/login?error=google_failed`,
  })(req, res, () => {
    // Ensure the session is persisted before cross-site redirect.
    req.session.save((err) => {
      if (err) return next(err);
      return res.redirect(`${clientUrl}/app`);
    });
  });
});

// ─── POST /api/auth/set-password ─────────────────────────────────────────────
// Allows OAuth users to create/set a password so they can also log in locally
router.post('/set-password', requireAuth, async (req, res) => {
  try {
    const { password } = req.body;
    if (!password || password.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters.' });
    }

    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });

    user.password   = password; // will be hashed by pre-save hook
    user.authMethod = user.googleId ? 'both' : 'local';
    await user.save();

    res.json({ success: true, message: 'Password set successfully. You can now sign in with email & password.' });
  } catch (err) {
    console.error('Set password error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// ─── POST /api/auth/change-password ──────────────────────────────────────────
router.post('/change-password', requireAuth, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({ success: false, message: 'New password must be at least 6 characters.' });
    }

    const user = await User.findById(req.user._id);

    // If user has an existing password, verify it first
    if (user.password) {
      if (!currentPassword) {
        return res.status(400).json({ success: false, message: 'Current password is required.' });
      }
      const isMatch = await user.matchPassword(currentPassword);
      if (!isMatch) {
        return res.status(401).json({ success: false, message: 'Current password is incorrect.' });
      }
    }

    user.password   = newPassword;
    user.authMethod = user.googleId ? 'both' : 'local';
    await user.save();

    res.json({ success: true, message: 'Password changed successfully.' });
  } catch (err) {
    console.error('Change password error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

module.exports = router;
