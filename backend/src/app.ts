import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { config } from './config/env.js';
import healthRouter, { cicdRouter, architectureRouter } from './routes/health.routes.js';
import reviewRouter from './routes/review.routes.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: config.corsOrigin.split(',').map((o) => o.trim()),
      methods: ['GET', 'POST', 'OPTIONS'],
    }),
  );
  app.use(express.json({ limit: '100kb' }));

  const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: config.rateLimitMax,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      success: false,
      error: {
        code: 'RATE_LIMIT_EXCEEDED',
        message: 'Too many requests. Please try again in 15 minutes.',
      },
    },
  });

  app.use('/api', limiter);
  app.use('/api', healthRouter);
  app.use('/api/review', reviewRouter);
  app.use('/api/cicd', cicdRouter);
  app.use('/api/architecture', architectureRouter);
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
