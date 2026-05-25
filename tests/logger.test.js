/**
 * tests/logger.test.js
 * Unit tests for requestLogger middleware.
 */

const { requestLogger } = require('../src/middleware/logger');

describe('requestLogger middleware', () => {
  let req, res, next;

  beforeEach(() => {
    req = { method: 'GET', path: '/tasks' };
    res = {
      statusCode: 200,
      on: jest.fn((event, cb) => {
        if (event === 'finish') { cb(); }
      }),
    };
    next = jest.fn();
  });

  test('calls next()', () => {
    const middleware = requestLogger();
    middleware(req, res, next);
    expect(next).toHaveBeenCalledTimes(1);
  });

  test('registers finish event listener on response', () => {
    const middleware = requestLogger();
    middleware(req, res, next);
    expect(res.on).toHaveBeenCalledWith('finish', expect.any(Function));
  });

  test('logs INFO for 2xx responses', () => {
    const consoleSpy = jest.spyOn(console, 'log').mockImplementation(() => {});
    res.statusCode = 200;

    const middleware = requestLogger();
    middleware(req, res, next);

    expect(consoleSpy).toHaveBeenCalledWith(
      expect.stringContaining('INFO')
    );
    consoleSpy.mockRestore();
  });

  test('logs WARN for 4xx responses', () => {
    const consoleSpy = jest.spyOn(console, 'log').mockImplementation(() => {});
    res.statusCode = 404;

    const middleware = requestLogger();
    middleware(req, res, next);

    expect(consoleSpy).toHaveBeenCalledWith(
      expect.stringContaining('WARN')
    );
    consoleSpy.mockRestore();
  });

  test('logs ERROR for 5xx responses', () => {
    const consoleSpy = jest.spyOn(console, 'log').mockImplementation(() => {});
    res.statusCode = 500;

    const middleware = requestLogger();
    middleware(req, res, next);

    expect(consoleSpy).toHaveBeenCalledWith(
      expect.stringContaining('ERROR')
    );
    consoleSpy.mockRestore();
  });

  test('log output includes method and path', () => {
    const consoleSpy = jest.spyOn(console, 'log').mockImplementation(() => {});
    req = { method: 'POST', path: '/tasks' };
    res.statusCode = 201;

    const middleware = requestLogger();
    middleware(req, res, next);

    expect(consoleSpy).toHaveBeenCalledWith(
      expect.stringContaining('POST')
    );
    expect(consoleSpy).toHaveBeenCalledWith(
      expect.stringContaining('/tasks')
    );
    consoleSpy.mockRestore();
  });

  test('log output includes status code', () => {
    const consoleSpy = jest.spyOn(console, 'log').mockImplementation(() => {});
    res.statusCode = 201;

    const middleware = requestLogger();
    middleware(req, res, next);

    expect(consoleSpy).toHaveBeenCalledWith(
      expect.stringContaining('201')
    );
    consoleSpy.mockRestore();
  });
});
