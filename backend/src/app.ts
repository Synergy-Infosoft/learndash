import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { env } from './config/env';
import { apiLimiter, authLimiter } from './middleware/rateLimiter';
import { errorHandler } from './middleware/errorHandler';

// Route imports
import authRoutes from './modules/auth/auth.routes';
import usersRoutes from './modules/users/users.routes';
import coursesRoutes from './modules/courses/courses.routes';
import lessonsRoutes from './modules/lessons/lessons.routes';
import enrollmentsRoutes from './modules/enrollments/enrollments.routes';
import paymentsRoutes from './modules/payments/payments.routes';
import liveSessionsRoutes from './modules/live-sessions/liveSessions.routes';
import adminRoutes from './modules/admin/admin.routes';

const app = express();

// Security middleware
// Note: In production, ensure HTTPS is enabled (e.g., via Nginx or Cloudflare)
app.set('trust proxy', 1); // Trust first proxy (required for secure cookies on Render/Vercel)
app.use(helmet());
app.use(cors({
  origin: env.FRONTEND_URL,
  credentials: true,
}));
app.use(cookieParser());
app.use(express.json());
app.use(apiLimiter);

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API routes
app.use('/api/v1/auth', authLimiter, authRoutes);
app.use('/api/v1/users', usersRoutes);
app.use('/api/v1/courses', coursesRoutes);
app.use('/api/v1/lessons', lessonsRoutes);
app.use('/api/v1/enrollments', enrollmentsRoutes);
app.use('/api/v1/payments', authLimiter, paymentsRoutes);
app.use('/api/v1/live-sessions', liveSessionsRoutes);
app.use('/api/v1/admin', adminRoutes);

// Error handler (must be last)
app.use(errorHandler);

export default app;
