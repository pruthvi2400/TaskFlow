import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import mongoose from 'mongoose';
import { config } from './config/config.js';
import { errorHandler, notFoundHandler } from './config/errorMiddleware.js';
import authRoutes from './routes/auth.js';
import projectRoutes from './routes/project.js';
import userRoutes from './routes/users.js';

const app = express();

// Security middleware
app.use(helmet());

// CORS - restricted to the configured client URL
app.use(
  cors({
    origin: config.clientUrl,
    credentials: true,
  })
);

// Body parsing
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Cookie parsing
app.use(cookieParser());

// Request logging
app.use(morgan('dev'));

// API health check
app.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    service: 'taskflow-api',
  });
});

// MongoDB health check
app.get('/health/mongo', (_req, res) => {
  const state = mongoose.connection.readyState;
  const stateMap = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };
  const dbState = stateMap[state] || 'unknown';

  if (state === 1) {
    res.json({ status: 'ok', database: 'connected' });
  } else {
    res.status(503).json({ status: 'error', database: dbState });
  }
});

// Auth routes
app.use('/api/v1/auth', authRoutes);

// Project routes (task routes are nested within project routes)
app.use('/api/v1/projects', projectRoutes);

// User routes
app.use('/api/v1/users', userRoutes);

// 404 handler
app.use(notFoundHandler);

// Centralized error handler
app.use(errorHandler);

export default app;
