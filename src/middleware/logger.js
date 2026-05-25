/**
 * middleware/logger.js
 * Simple HTTP request logger middleware.
 * Logs method, path, status code, and response time for every request.
 */

/**
 * Creates a request logger middleware.
 * @returns {Function} Express middleware
 */
function requestLogger() {
  return (req, res, next) => {
    const start = Date.now();
    const timestamp = new Date().toISOString();

    // Log when response finishes
    res.on('finish', () => {
      const duration = Date.now() - start;
      const logLevel = res.statusCode >= 500 ? 'ERROR' :
        res.statusCode >= 400 ? 'WARN' : 'INFO';

      console.log(
        `[${timestamp}] ${logLevel} ${req.method} ${req.path} → ${res.statusCode} (${duration}ms)`
      );
    });

    next();
  };
}

module.exports = { requestLogger };
