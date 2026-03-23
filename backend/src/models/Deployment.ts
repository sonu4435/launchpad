import mongoose, { Document, Schema } from 'mongoose';

/**
 * Deployment Model
 *
 * Tracks the full lifecycle of a deployment from trigger to live URL.
 *
 * DEPLOYMENT STATUS LIFECYCLE:
 * queued → cloning → building → pushing → deploying → running
 *                                                    ↘ failed
 *
 * Each deployment creates:
 * 1. A Docker image (built from the user's repo)
 * 2. An EC2 instance (or reuses one) running the container
 * 3. A subdomain record in Route 53
 */
export type DeploymentStatus =
  | 'queued'
  | 'cloning'
  | 'building'
  | 'pushing'
  | 'deploying'
  | 'running'
  | 'failed'
  | 'stopped';

export interface IDeploymentLog {
  timestamp: Date;
  level: 'info' | 'warn' | 'error' | 'success';
  message: string;
  phase: DeploymentStatus;
}

export interface IDeployment extends Document {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;

  // Repository info
  repoFullName: string;   // e.g. "username/my-app"
  repoBranch: string;     // e.g. "main"
  repoUrl: string;        // GitHub clone URL
  commitSha?: string;     // The exact commit being deployed

  // Docker
  dockerImageTag: string; // e.g. "launchpad/username-my-app:abc123"
  dockerfileDetected: boolean;
  autoDockerfile: boolean; // Did we generate the Dockerfile?

  // AWS
  useOwnAws: boolean;
  ec2InstanceId?: string;
  ec2PublicIp?: string;
  s3BucketKey?: string;  // Where build artifacts are stored

  // Deployment result
  status: DeploymentStatus;
  liveUrl?: string;       // The final URL user receives
  subdomain?: string;     // e.g. "my-app-abc123"
  port: number;           // Port the container exposes

  // Logs (each step appends to this array)
  logs: IDeploymentLog[];

  // Timing
  startedAt?: Date;
  completedAt?: Date;
  buildDurationMs?: number;

  createdAt: Date;
  updatedAt: Date;
}

const DeploymentLogSchema = new Schema<IDeploymentLog>(
  {
    timestamp: { type: Date, default: Date.now },
    level: { type: String, enum: ['info', 'warn', 'error', 'success'], default: 'info' },
    message: { type: String, required: true },
    phase: { type: String, required: true },
  },
  { _id: false }
);

const DeploymentSchema = new Schema<IDeployment>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },

    repoFullName: { type: String, required: true },
    repoBranch: { type: String, default: 'main' },
    repoUrl: { type: String, required: true },
    commitSha: String,

    dockerImageTag: { type: String, required: true },
    dockerfileDetected: { type: Boolean, default: false },
    autoDockerfile: { type: Boolean, default: false },

    useOwnAws: { type: Boolean, default: false },
    ec2InstanceId: String,
    ec2PublicIp: String,
    s3BucketKey: String,

    status: {
      type: String,
      enum: ['queued', 'cloning', 'building', 'pushing', 'deploying', 'running', 'failed', 'stopped'],
      default: 'queued',
      index: true,
    },
    liveUrl: String,
    subdomain: String,
    port: { type: Number, default: 3000 },

    logs: [DeploymentLogSchema],

    startedAt: Date,
    completedAt: Date,
    buildDurationMs: Number,
  },
  {
    timestamps: true,
  }
);

// Compound index for querying a user's deployments sorted by date
DeploymentSchema.index({ userId: 1, createdAt: -1 });

export const DeploymentModel = mongoose.model<IDeployment>('Deployment', DeploymentSchema);
