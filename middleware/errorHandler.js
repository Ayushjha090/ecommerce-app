const config = require('../config');
const logger = require("../services/logger");

/**
 * Global Error Handler Middleware
 * Handles all errors thrown in the application
 * Must have 4 parameters (err, req, res, next) for Express to recognize it as error middleware
 */
const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || err.status || 500;

  logger.error("Error occurred", {
    statusCode,
    message: err.message,
    stack: err.stack,
    url: req.url,
    method: req.method,
  });

  // Prepare error response
  const errorResponse = {
    error: true,
    message: err.message || "Oops! Something went wrong",
    ...(config.nodeEnv === "development" && {
      stack: err.stack,
      details: err,
    }),
  };

  // Send error response
  res.status(statusCode).json(errorResponse);
};

module.exports = errorHandler;