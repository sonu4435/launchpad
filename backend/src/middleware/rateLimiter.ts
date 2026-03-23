import rateLimit from 'express-rate-limit';

/** General API rate limit: 100 requests per 15 minutes */
export const rateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests. Please try again later.' },
});

/** Stricter limit for deployment triggers: 10 per hour */
export const deploymentLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 10,
  message: { error: 'Too many deployments. You can deploy up to 10 times per hour.' },
});

/** Auth endpoints: 20 attempts per 15 minutes */
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { error: 'Too many auth attempts. Please try again later.' },
});
