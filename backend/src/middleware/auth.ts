import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { AppError } from './errorHandler';
import { UserModel } from '../models/User';

// Extend Express Request type to include user
declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        email: string;
        githubConnected: boolean;
      };
    }
  }
}

/**
 * Middleware: verify JWT token from Authorization header.
 * Attaches the decoded user to req.user.
 *
 * HOW JWT WORKS HERE:
 * 1. User logs in via OAuth (GitHub/Google)
 * 2. Backend creates a JWT containing the user's MongoDB _id
 * 3. Frontend stores this JWT in localStorage or a cookie
 * 4. Every protected API request sends: Authorization: Bearer <token>
 * 5. This middleware verifies the token and fetches the user from DB
 */
export async function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader?.startsWith('Bearer ')) {
      throw new AppError('No token provided', 401, 'NO_TOKEN');
    }

    const token = authHeader.split(' ')[1];
    const secret = process.env.JWT_SECRET;

    if (!secret) {
      throw new AppError('Server configuration error', 500);
    }

    // Verify and decode the token
    const decoded = jwt.verify(token, secret) as { userId: string };

    // Fetch fresh user data (so revoked sessions don't persist)
    const user = await UserModel.findById(decoded.userId).select('-__v');

    if (!user) {
      throw new AppError('User not found', 401, 'USER_NOT_FOUND');
    }

    // Attach to request for downstream handlers
    req.user = {
      id: user._id.toString(),
      email: user.email,
      githubConnected: !!user.githubAccessToken,
    };

    next();
  } catch (err) {
    next(err);
  }
}

/** Middleware: requires GitHub to be connected (for repo operations) */
export async function requireGitHub(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  if (!req.user?.githubConnected) {
    res.status(403).json({
      error: 'GitHub account not connected',
      code: 'GITHUB_NOT_CONNECTED',
      action: 'Connect your GitHub account in settings to access repositories.',
    });
    return;
  }
  next();
}
