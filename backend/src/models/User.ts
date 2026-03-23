import mongoose, { Document, Schema } from 'mongoose';

/**
 * User Model
 *
 * Supports both GitHub and Google OAuth.
 * A user can log in via Google AND connect their GitHub account later.
 *
 * SCHEMA DESIGN DECISIONS:
 * - githubId / googleId: null if not connected, string if connected
 * - githubAccessToken: stored to make GitHub API calls on behalf of user
 * - awsCredentials: encrypted AWS keys (if user brings their own)
 * - plan: 'free' | 'pro' — designed for future SaaS monetization
 */
export interface IUser extends Document {
  _id: mongoose.Types.ObjectId;
  email: string;
  name: string;
  avatarUrl?: string;

  // OAuth providers
  githubId?: string;
  githubUsername?: string;
  githubAccessToken?: string;  // Used to call GitHub API

  googleId?: string;

  // AWS credentials (for "bring your own AWS" feature)
  awsCredentials?: {
    accessKeyId: string;      // Encrypted before storage
    secretAccessKey: string;  // Encrypted before storage
    region: string;
  };

  // Platform
  plan: 'free' | 'pro';
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    avatarUrl: String,

    // GitHub
    githubId: { type: String, sparse: true, index: true },
    githubUsername: String,
    githubAccessToken: String, // In production: encrypt this field

    // Google
    googleId: { type: String, sparse: true, index: true },

    // AWS (bring your own)
    awsCredentials: {
      accessKeyId: String,
      secretAccessKey: String, // In production: encrypt with KMS
      region: { type: String, default: 'us-east-1' },
    },

    plan: {
      type: String,
      enum: ['free', 'pro'],
      default: 'free',
    },
    isActive: { type: Boolean, default: true },
  },
  {
    timestamps: true, // Automatically manages createdAt / updatedAt
    toJSON: {
      // Never return sensitive fields when serializing to JSON
      transform(_, ret) {
        delete ret.githubAccessToken;
        delete ret.awsCredentials?.secretAccessKey;
        delete ret.__v;
        return ret;
      },
    },
  }
);

export const UserModel = mongoose.model<IUser>('User', UserSchema);
