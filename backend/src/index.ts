import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import dotenv from 'dotenv';

import { connectMongoDB } from './config/mongodb';
import { connectSupabase } from './config/supabase';
import { logger } from './utils/logger';
import { errorHandler } from './middleware/errorHandler';
import { rateLimiter } from './middleware/rateLimiter';

// Routes
import authRoutes from './routes/auth';
import userRoutes from './routes/users';
import repoRoutes from './routes/repos';
import deploymentRoutes from './routes/deployments';
import awsRoutes from './routes/aws';

dotenv.config();

const app = express();
const httpServer = createServer(app);

// ── WebSocket Server ──────────────────────────────────────────
// Used to stream real-time deployment logs to the frontend
export const io = new SocketIOServer(httpServer, {
  cors: {
    origin: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
    methods: ['GET', 'POST'],
    credentials: true,
  },
});

io.on('connection', (socket) => {
  logger.info(`Socket connected: ${socket.id}`);

  // Client subscribes to a specific deployment's logs
  socket.on('subscribe:deployment', (deploymentId: string) => {
    socket.join(`deployment:${deploymentId}`);
    logger.info(`Socket ${socket.id} subscribed to deployment ${deploymentId}`);
  });

  socket.on('disconnect', () => {
    logger.info(`Socket disconnected: ${socket.id}`);
  });
});

// ── Middleware ────────────────────────────────────────────────
app.use(helmet()); // Security headers
app.use(cors({
  origin: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan('combined', {
  stream: { write: (msg) => logger.http(msg.trim()) },
}));

// ── Rate Limiting ─────────────────────────────────────────────
app.use('/api/', rateLimiter);

// ── Health Check ──────────────────────────────────────────────
app.get('/health', (_, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    service: 'launchpad-backend',
    version: process.env.npm_package_version || '1.0.0',
  });
});

// ── API Routes ────────────────────────────────────────────────
app.use('/auth', authRoutes);           // /auth/github, /auth/google, /auth/logout
app.use('/api/users', userRoutes);      // /api/users/me, /api/users/:id
app.use('/api/repos', repoRoutes);      // /api/repos (list GitHub repos)
app.use('/api/deployments', deploymentRoutes); // /api/deployments (CRUD + trigger)
app.use('/api/aws', awsRoutes);         // /api/aws/validate-credentials

// ── 404 Handler ───────────────────────────────────────────────
app.use('*', (_, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// ── Error Handler ─────────────────────────────────────────────
app.use(errorHandler);

// ── Start Server ──────────────────────────────────────────────
const PORT = parseInt(process.env.PORT || '4000', 10);

async function bootstrap() {
  try {
    // Connect to databases
    await connectMongoDB();
    logger.info('✅ MongoDB connected');

    await connectSupabase();
    logger.info('✅ Supabase connected');

    httpServer.listen(PORT, () => {
      logger.info(`🚀 Launchpad backend running on port ${PORT}`);
      logger.info(`📡 WebSocket server ready`);
      logger.info(`🌍 Environment: ${process.env.NODE_ENV}`);
    });
  } catch (err) {
    logger.error('Failed to start server:', err);
    process.exit(1);
  }
}

bootstrap();

export default app;
