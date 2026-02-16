const logger = require('../services/logger');

const requestLogger = (req, res, next) => {
    const start = process.hrtime.bigint();

    res.on('finish', () => {
        const durationNs = process.hrtime.bigint() - start;
        const durationMs = Number(durationNs) / 1e6;

        logger.request({
            method: req.method,
            url: req.originalUrl || req.url,
            statusCode: res.statusCode,
            contentLength: res.get('Content-Length'),
            durationMs: durationMs.toFixed(2),
        });
    });

    next();
}

module.exports = requestLogger;