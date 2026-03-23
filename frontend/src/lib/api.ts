import axios, { AxiosInstance, AxiosError } from 'axios';
import type {
  User,
  Repository,
  Deployment,
  TriggerDeploymentPayload,
  TriggerDeploymentResponse,
} from '@/types';

/**
 * Central API client.
 * Automatically attaches JWT from localStorage to every request.
 * Handles 401 errors by redirecting to login.
 */
function createApiClient(): AxiosInstance {
  const client = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000',
    timeout: 30000,
    headers: { 'Content-Type': 'application/json' },
  });

  // Request interceptor: attach token
  client.interceptors.request.use((config) => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('launchpad_token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  });

  // Response interceptor: handle auth errors
  client.interceptors.response.use(
    (response) => response,
    (error: AxiosError) => {
      if (error.response?.status === 401 && typeof window !== 'undefined') {
        localStorage.removeItem('launchpad_token');
        window.location.href = '/';
      }
      return Promise.reject(error);
    }
  );

  return client;
}

const api = createApiClient();

// ── Auth ──────────────────────────────────────────────────────
export const authApi = {
  getMe: async (): Promise<User> => {
    const { data } = await api.get('/auth/me');
    return data;
  },
  logout: async (): Promise<void> => {
    await api.post('/auth/logout');
  },
};

// ── Users ─────────────────────────────────────────────────────
export const usersApi = {
  getProfile: async (): Promise<{ user: User }> => {
    const { data } = await api.get('/api/users/me');
    return data;
  },
  updateProfile: async (name: string): Promise<{ user: User }> => {
    const { data } = await api.patch('/api/users/me', { name });
    return data;
  },
  saveAwsCredentials: async (creds: {
    accessKeyId: string;
    secretAccessKey: string;
    region: string;
  }): Promise<void> => {
    await api.post('/api/users/me/aws-credentials', creds);
  },
};

// ── Repos ─────────────────────────────────────────────────────
export const reposApi = {
  listRepos: async (): Promise<{ repos: Repository[] }> => {
    const { data } = await api.get('/api/repos');
    return data;
  },
  getBranches: async (owner: string, repo: string): Promise<{ branches: string[] }> => {
    const { data } = await api.get(`/api/repos/${owner}/${repo}/branches`);
    return data;
  },
};

// ── Deployments ───────────────────────────────────────────────
export const deploymentsApi = {
  list: async (): Promise<{ deployments: Deployment[] }> => {
    const { data } = await api.get('/api/deployments');
    return data;
  },
  get: async (id: string): Promise<{ deployment: Deployment }> => {
    const { data } = await api.get(`/api/deployments/${id}`);
    return data;
  },
  getLogs: async (id: string): Promise<{ logs: Deployment['logs']; status: string }> => {
    const { data } = await api.get(`/api/deployments/${id}/logs`);
    return data;
  },
  trigger: async (payload: TriggerDeploymentPayload): Promise<TriggerDeploymentResponse> => {
    const { data } = await api.post('/api/deployments', payload);
    return data;
  },
  stop: async (id: string): Promise<void> => {
    await api.post(`/api/deployments/${id}/stop`);
  },
  delete: async (id: string): Promise<void> => {
    await api.delete(`/api/deployments/${id}`);
  },
};

// ── AWS ───────────────────────────────────────────────────────
export const awsApi = {
  validateCredentials: async (creds: {
    accessKeyId: string;
    secretAccessKey: string;
    region: string;
  }): Promise<{ valid: boolean; account: string; arn: string }> => {
    const { data } = await api.post('/api/aws/validate', creds);
    return data;
  },
};

export default api;
