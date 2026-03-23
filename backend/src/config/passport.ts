import passport from 'passport';
import { Strategy as GitHubStrategy } from 'passport-github2';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { UserModel } from '../models/User';
import { logger } from '../utils/logger';

/**
 * HOW PASSPORT OAUTH WORKS:
 *
 * 1. User clicks "Login with GitHub"
 * 2. We redirect them to GitHub with our client_id
 * 3. User authorizes our app on GitHub
 * 4. GitHub redirects back to our callback URL with a temporary `code`
 * 5. Passport exchanges that `code` for an `accessToken` (server-to-server)
 * 6. Passport calls our verify function with the token + profile
 * 7. We find or create the user in MongoDB
 * 8. We generate a JWT and redirect the user to the frontend
 */

// ── GitHub Strategy ───────────────────────────────────────────
passport.use(
  new GitHubStrategy(
    {
      clientID: process.env.GITHUB_CLIENT_ID!,
      clientSecret: process.env.GITHUB_CLIENT_SECRET!,
      callbackURL: process.env.GITHUB_CALLBACK_URL!,
      scope: ['user:email', 'repo'],
    },
    async (accessToken, _refreshToken, profile, done) => {
      try {
        const email =
          profile.emails?.[0]?.value ||
          `${profile.username}@github.placeholder`;

        // Find existing user by GitHub ID first, then fall back to email
        let user = await UserModel.findOne({ githubId: profile.id });

        if (!user) {
          // Check if a user with this email exists (e.g., signed up with Google)
          user = await UserModel.findOne({ email });

          if (user) {
            // Link GitHub to the existing account
            user.githubId = profile.id;
            user.githubUsername = profile.username || undefined;
            user.githubAccessToken = accessToken;
            await user.save();
            logger.info(`Linked GitHub to existing account: ${email}`);
          } else {
            // Brand new user
            user = await UserModel.create({
              email,
              name: profile.displayName || profile.username || 'GitHub User',
              avatarUrl: profile.photos?.[0]?.value,
              githubId: profile.id,
              githubUsername: profile.username,
              githubAccessToken: accessToken,
            });
            logger.info(`New user created via GitHub: ${email}`);
          }
        } else {
          // Refresh the access token on every login
          user.githubAccessToken = accessToken;
          await user.save();
        }

        return done(null, user);
      } catch (err) {
        logger.error('GitHub OAuth error:', err);
        return done(err as Error);
      }
    }
  )
);

// ── Google Strategy ───────────────────────────────────────────
passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      callbackURL: process.env.GOOGLE_CALLBACK_URL!,
    },
    async (_accessToken, _refreshToken, profile, done) => {
      try {
        const email = profile.emails?.[0]?.value;

        if (!email) {
          return done(new Error('No email returned from Google'));
        }

        let user = await UserModel.findOne({ googleId: profile.id });

        if (!user) {
          user = await UserModel.findOne({ email });

          if (user) {
            // Link Google to an existing account (e.g. they used GitHub before)
            user.googleId = profile.id;
            await user.save();
            logger.info(`Linked Google to existing account: ${email}`);
          } else {
            user = await UserModel.create({
              email,
              name: profile.displayName || 'Google User',
              avatarUrl: profile.photos?.[0]?.value,
              googleId: profile.id,
            });
            logger.info(`New user created via Google: ${email}`);
          }
        }

        return done(null, user);
      } catch (err) {
        logger.error('Google OAuth error:', err);
        return done(err as Error);
      }
    }
  )
);

// We use JWT (stateless), so no session serialization needed
passport.serializeUser((user: any, done) => done(null, user._id));
passport.deserializeUser(async (id: string, done) => {
  try {
    const user = await UserModel.findById(id);
    done(null, user);
  } catch (err) {
    done(err);
  }
});
