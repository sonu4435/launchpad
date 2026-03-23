import mongoose from 'mongoose';
import { logger } from '../utils/logger';

/**
 * Connect to MongoDB using Mongoose.
 *
 * WHY MONGODB?
 * MongoDB is used as the primary database because deployment data is
 * semi-structured and changes frequently during development. The flexible
 * schema lets us iterate quickly without migrations. We store:
 * - User profiles
 * - Deployment records (status, logs, URLs)
 * - Repository metadata
 * - Build history
 *
 * Supabase handles auth session state and real-time subscriptions.
 */
export async function connectMongoDB(): Promise<void> {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    throw new Error('MONGODB_URI environment variable is not set');
  }

  // Mongoose connection options
  mongoose.set('strictQuery', true);

  try {
    await mongoose.connect(uri, {
      // Connection pool — how many simultaneous DB connections to keep open
      maxPoolSize: 10,
      minPoolSize: 2,
      // If not connected in 10s, throw an error
      serverSelectionTimeoutMS: 10000,
      // Keep connection alive
      heartbeatFrequencyMS: 2000,
    });
  } catch (err) {
    logger.error('MongoDB connection failed:', err);
    throw err;
  }

  // Log all mongoose events in development
  mongoose.connection.on('error', (err) => {
    logger.error('MongoDB error:', err);
  });

  mongoose.connection.on('disconnected', () => {
    logger.warn('MongoDB disconnected. Attempting to reconnect...');
  });

  mongoose.connection.on('reconnected', () => {
    logger.info('MongoDB reconnected');
  });

  if (process.env.NODE_ENV === 'development') {
    // Log all queries in development (useful for learning/debugging)
    mongoose.set('debug', (collectionName, method, query, doc) => {
      logger.debug(`Mongoose: ${collectionName}.${method}`, { query, doc });
    });
  }
}

export function getMongoDBStatus(): string {
  const states: Record<number, string> = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };
  return states[mongoose.connection.readyState] || 'unknown';
}
