/**
 * app.js — Entry point
 * Starts the HTTP server.
 */

const { createApp } = require('./server');

const PORT = process.env.PORT || 3000;
const app = createApp();

app.listen(PORT, () => {
  console.log(`✅  Task Reminder API running on http://localhost:${PORT}`);
  console.log(`📋  Environment: ${process.env.NODE_ENV || 'development'}`);
});

module.exports = app;
