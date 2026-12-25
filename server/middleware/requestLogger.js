/**
 * Privacy-safe request logger.
 * Never logs request bodies, cookies, authorization headers, or sensitive thought content.
 */

export const requestLogger = (req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    if (req.originalUrl.startsWith('/api/health')) return;
    console.log(`[HTTP] ${req.method} ${req.path} ${res.statusCode} - ${duration}ms`);
  });
  next();
};

export default requestLogger;
