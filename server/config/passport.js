const passport = require('passport');
const LocalStrategy = require('passport-local').Strategy;
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const User = require('../models/User');

function normalizeUrl(value) {
  const raw = (value || '').trim();
  if (!raw) return '';
  const withProtocol = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  return withProtocol.replace(/\/+$/, '');
}

function getGoogleCallbackUrl() {
  const clientBase = normalizeUrl(process.env.CLIENT_URL);
  const explicit = normalizeUrl(process.env.GOOGLE_CALLBACK_URL);

  // In production, prefer frontend-origin callback so session cookies are set
  // on the same origin that serves the app (/api proxy through Vercel).
  if (clientBase) {
    const preferred = `${clientBase}/api/auth/google/callback`;
    if (explicit && explicit !== preferred) {
      console.warn(
        `[Auth] Ignoring GOOGLE_CALLBACK_URL (${explicit}) and using CLIENT_URL callback (${preferred}).`
      );
    }
    return preferred;
  }

  if (explicit) return explicit;

  const serverBase = normalizeUrl(process.env.SERVER_URL);
  return serverBase ? `${serverBase}/api/auth/google/callback` : '';
}

const googleCallbackUrl = getGoogleCallbackUrl();
const hasGoogleOAuth = Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET && googleCallbackUrl);

// ─── Serialize / Deserialize ─────────────────────────────────────────────────

passport.serializeUser((user, done) => {
  done(null, user._id);
});

passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id);
    done(null, user);
  } catch (err) {
    done(err, null);
  }
});

// ─── Local Strategy ──────────────────────────────────────────────────────────

passport.use(
  new LocalStrategy({ usernameField: 'email' }, async (email, password, done) => {
    try {
      const user = await User.findOne({ email: email.toLowerCase() });

      if (!user) {
        return done(null, false, { message: 'No account found with that email address.' });
      }

      if (!user.password) {
        return done(null, false, {
          message:
            'This account was created with Google. Please sign in with Google or set a password first.',
        });
      }

      const isMatch = await user.matchPassword(password);
      if (!isMatch) {
        return done(null, false, { message: 'Incorrect password.' });
      }

      return done(null, user);
    } catch (err) {
      return done(err);
    }
  })
);

// ─── Google OAuth Strategy ───────────────────────────────────────────────────
if (hasGoogleOAuth) {
  passport.use(
    new GoogleStrategy(
      {
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL: googleCallbackUrl,
      },
      async (accessToken, refreshToken, profile, done) => {
        try {
          const email = profile.emails?.[0]?.value?.toLowerCase();
          if (!email) {
            return done(null, false, { message: 'No email returned from Google.' });
          }

          // Check if a user with this Google ID already exists
          let user = await User.findOne({ googleId: profile.id });

          if (user) {
            // Already linked – just return
            return done(null, user);
          }

          // Check if an account with this email exists (local method)
          user = await User.findOne({ email });

          if (user) {
            // Link Google to existing local account
            user.googleId = profile.id;
            user.authMethod = 'both';
            if (!user.avatar && profile.photos?.[0]?.value) {
              user.avatar = profile.photos[0].value;
            }
            await user.save();
            return done(null, user);
          }

          // Create brand-new user via Google
          const nameParts = (profile.displayName || '').split(' ');
          user = await User.create({
            googleId: profile.id,
            email,
            firstName: nameParts[0] || '',
            lastName: nameParts.slice(1).join(' ') || '',
            avatar: profile.photos?.[0]?.value || null,
            authMethod: 'google',
            password: null, // No password yet — can be set later
          });

          return done(null, user);
        } catch (err) {
          return done(err);
        }
      }
    )
  );
} else {
  console.warn('[Auth] Google OAuth disabled: set GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, and CLIENT_URL (or GOOGLE_CALLBACK_URL / SERVER_URL).');
}

module.exports = passport;
