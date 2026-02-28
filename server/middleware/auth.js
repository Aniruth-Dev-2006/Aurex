/**
 * Ensures the request is authenticated.
 * Returns 401 JSON if not.
 */
const requireAuth = (req, res, next) => {
  if (req.isAuthenticated && req.isAuthenticated()) {
    return next();
  }
  return res.status(401).json({ success: false, message: 'Not authenticated. Please log in.' });
};

module.exports = { requireAuth };
