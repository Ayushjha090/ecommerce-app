/**
 * 404 Not Found Middleware
 * Handles requests to routes that don't exist
 */
const notFound = (req, res, next) => {
    res.status(404).json({
        error: true,
        message: `Route not found: ${req.method} ${req.url}`,
        path: req.path,
        method: req.method,
    });
};

module.exports = notFound;