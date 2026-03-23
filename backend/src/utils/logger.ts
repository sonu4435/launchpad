import winston from 'winston';

const { combine, timestamp, printf, colorize, errors } = winston.format;

// Custom log format: [2024-01-15 10:30:00] INFO: Message
const logFormat = printf(({ level, message, timestamp, stack }) => {
  return `[${timestamp}] ${level}: ${stack || message}`;
});

export const logger = winston.createLogger({
  level: process.env.NODE_ENV === 'development' ? 'debug' : 'info',
  format: combine(
    errors({ stack: true }),
    timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    process.env.NODE_ENV === 'development'
      ? combine(colorize(), logFormat)
      : winston.format.json()
  ),
  transports: [
    new winston.transports.Console(),
    // In production, also write to files
    ...(process.env.NODE_ENV === 'production'
      ? [
          new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
          new winston.transports.File({ filename: 'logs/combined.log' }),
        ]
      : []),
  ],
});
