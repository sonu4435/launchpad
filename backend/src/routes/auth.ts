import { Router } from 'express';
import passport from 'passport';
import {
  githubCallback,
  googleCallback,
  connectGitHub,
  connectGitHubCallback,
  logout,
  getMe,
} from '../controllers/authController';
import { requireAuth } from '../middleware/auth';
import { authLimiter } from '../middleware/rateLimiter';
import '../config/passport'; // Side-effect: registers strategies

const router = Router();

// ── GitHub OAuth ──────────────────────────────────────────────
// Step 1: Redirect user to GitHub's OAuth page
router.get(
  '/github',
  authLimiter,
  passport.authenticate('github', {
    scope: ['user:email', 'repo', 'read:org'],
    session: false,
  })
);

// Step 2: GitHub redirects back here with a code
router.get(
  '/github/callback',
  passport.authenticate('github', { session: false, failureRedirect: '/auth/failed' }),
  githubCallback
);

// ── Google OAuth ──────────────────────────────────────────────
router.get(
  '/google',
  authLimiter,
  passport.authenticate('google', {
    scope: ['profile', 'email'],
    session: false,
  })
);

router.get(
  '/google/callback',
  passport.authenticate('google', { session: false, failureRedirect: '/auth/failed' }),
  googleCallback
);

// ── Connect GitHub to existing Google account ─────────────────
// Allows users who signed up with Google to link GitHub later
router.get('/github/connect', requireAuth, connectGitHub);
router.get('/github/connect/callback', requireAuth, connectGitHubCallback);

// ── Session ───────────────────────────────────────────────────
router.get('/me', requireAuth, getMe);
router.post('/logout', requireAuth, logout);

// ── Failure fallback ──────────────────────────────────────────
router.get('/failed', (_, res) => {
  res.redirect(
    `${process.env.NEXT_PUBLIC_APP_URL}/auth/error?message=OAuth+authentication+failed`
  );
});

export default router;
