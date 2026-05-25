/**
 * server.js
 * Express app factory — exported separately from app.js for testability.
 */

const express = require('express');
const taskRoutes = require('./routes/tasks');

function createApp() {
  const app = express();

  app.use(express.json());
  app.use(express.urlencoded({ extended: false }));

  // Health check endpoint (used by CI pipeline)
  app.get('/health', (req, res) => {
    res.json({
      status: 'ok',
      service: 'task-reminder-rpl',
      version: process.env.npm_package_version || '1.0.0',
      environment: process.env.NODE_ENV || 'development',
      timestamp: new Date().toISOString(),
    });
  });

  // API root
  app.get('/', (req, res) => {
    res.json({
      message: 'Welcome to Task Reminder API 🚀',
      version: '1.0.0',
      endpoints: {
        health: 'GET /health',
        tasks: {
          list: 'GET /tasks?status=pending|done',
          stats: 'GET /tasks/stats',
          get: 'GET /tasks/:id',
          create: 'POST /tasks',
          update: 'PATCH /tasks/:id',
          complete: 'PATCH /tasks/:id/complete',
          delete: 'DELETE /tasks/:id',
        },
      },
    });
  });

  app.use('/tasks', taskRoutes);

  // 404 handler
  app.use((req, res) => {
    res.status(404).json({ success: false, error: `Route ${req.method} ${req.path} not found.` });
  });

  // Global error handler
  app.use((err, req, res, _next) => {
    console.error('[ERROR]', err);
    res.status(500).json({ success: false, error: 'Internal server error.' });
  });

  return app;
}

module.exports = { createApp };
