// ── User ─────────────────────────────────────────────────────
export interface User {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string;
  githubConnected: boolean;
  githubUsername?: string;
  googleId?: string;
  plan: 'free' | 'pro';
  createdAt: string;
}

// ── Repository ────────────────────────────────────────────────
export interface Repository {
  id: number;
  fullName: string;
  name: string;
  description: string | null;
  language: string | null;
  isPrivate: boolean;
  defaultBranch: string;
  updatedAt: string;
  cloneUrl: string;
  htmlUrl: string;
}

// ── Deployment ────────────────────────────────────────────────
export type DeploymentStatus =
  | 'queued'
  | 'cloning'
  | 'building'
  | 'pushing'
  | 'deploying'
  | 'running'
  | 'failed'
  | 'stopped';

export interface DeploymentLog {
  timestamp: string;
  level: 'info' | 'warn' | 'error' | 'success';
  message: string;
  phase: DeploymentStatus;
}

export interface Deployment {
  _id: string;
  userId: string;
  repoFullName: string;
  repoBranch: string;
  repoUrl: string;
  commitSha?: string;
  dockerImageTag: string;
  dockerfileDetected: boolean;
  autoDockerfile: boolean;
  useOwnAws: boolean;
  ec2InstanceId?: string;
  ec2PublicIp?: string;
  status: DeploymentStatus;
  liveUrl?: string;
  subdomain?: string;
  port: number;
  logs: DeploymentLog[];
  startedAt?: string;
  completedAt?: string;
  buildDurationMs?: number;
  createdAt: string;
  updatedAt: string;
}

// ── API Responses ─────────────────────────────────────────────
export interface ApiResponse<T> {
  data?: T;
  error?: string;
  code?: string;
}

export interface TriggerDeploymentPayload {
  repoFullName: string;
  repoBranch: string;
  repoUrl: string;
  useOwnAws: boolean;
  port: number;
}

export interface TriggerDeploymentResponse {
  deploymentId: string;
  status: 'queued';
  message: string;
  wsChannel: string;
}

// ── Docs ──────────────────────────────────────────────────────
export interface DocSection {
  id: string;
  title: string;
  href: string;
}

export interface DocCategory {
  title: string;
  icon?: string;
  sections: DocSection[];
}

// ── Auth Store ────────────────────────────────────────────────
export interface AuthStore {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  setUser: (user: User | null) => void;
  setToken: (token: string | null) => void;
  logout: () => void;
  initialize: () => Promise<void>;
}
