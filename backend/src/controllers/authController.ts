import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { IUser } from '../models/User';
import { logger } from '../utils/logger';

/**
 * Generate a signed JWT for a user.
 * The token contains the user's MongoDB _id.
 * The frontend stores this and sends it with every request.
 */
function generateToken(userId: string): string {
  const secret = process.env.JWT_SECRET!;
  return jwt.sign({ userId }, secret, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}

/**
 * After GitHub OAuth success, create JWT and redirect to frontend.
 * The frontend reads the token from the URL query param and stores it.
 */
export function githubCallback(req: Request, res: Response): void {
  const user = req.user as IUser;
  const token = generateToken(user._id.toString());

  logger.info(`GitHub login successful for user: ${user.email}`);

  // Redirect to frontend with token in query string
  // Frontend will strip this from the URL and store in localStorage
  res.redirect(
    `${process.env.NEXT_PUBLIC_APP_URL}/auth/callback?token=${token}&provider=github`
  );
}

/**
 * After Google OAuth success, create JWT and redirect to frontend.
 */
export function googleCallback(req: Request, res: Response): void {
  const user = req.user as IUser;
  const token = generateToken(user._id.toString());

  logger.info(`Google login successful for user: ${user.email}`);

  res.redirect(
    `${process.env.NEXT_PUBLIC_APP_URL}/auth/callback?token=${token}&provider=google`
  );
}

/**
 * Connect GitHub to an existing (Google-authed) account.
 * Redirects user to GitHub OAuth with a special scope.
 */
export function connectGitHub(req: Request, res: Response): void {
  // Store user ID in state param so we know who to link after callback
  const state = Buffer.from(JSON.stringify({ userId: req.user!.id })).toString('base64');
  const params = new URLSearchParams({
    client_id: process.env.GITHUB_CLIENT_ID!,
    redirect_uri: `${process.env.NEXT_PUBLIC_API_URL}/auth/github/connect/callback`,
    scope: 'user:email repo',
    state,
  });
  res.redirect(`https://github.com/login/oauth/authorize?${params}`);
}

export async function connectGitHubCallback(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    // This is handled by the GitHub strategy with the connect scope
    // The strategy will detect the existing user and link accounts
    res.redirect(`${process.env.NEXT_PUBLIC_APP_URL}/dashboard?github=connected`);
  } catch (err) {
    next(err);
  }
}

/** GET /auth/me — return current user's profile */
export async function getMe(req: Request, res: Response): Promise<void> {
  res.json({
    id: req.user!.id,
    email: req.user!.email,
    githubConnected: req.user!.githubConnected,
  });
}

/** POST /auth/logout — client should delete the token; this is just a signal */
export function logout(_req: Request, res: Response): void {
  // With JWT, logout is handled client-side by deleting the token.
  // This endpoint exists so the frontend has a place to call for cleanup.
  res.json({ message: 'Logged out successfully' });
}
