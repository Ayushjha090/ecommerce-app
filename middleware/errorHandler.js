const { Prisma } = require("@prisma/client");

const config = require("../config");
const logger = require("../services/logger");
const AppError = require("../utils/errors/AppError");

/**
 * Maps Prisma errors to AppErrors
 * Keeps database errors away from API responses
 */
const handlePrismaError = (err) => {
  // Prisma known request errors (query errors)
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    switch (err.code) {
      case "P2002":
        // unique constraint violation
        // e.g. duplicate category name
        return new AppError(
          `A record with this ${err.meta?.target} already exists`,
          409, // Conflict
        );

      case "P2003":
        // foreign key constraint violation
        // e.g. parentId points to non-existent category
        return new AppError(
          `Related record not found for field ${err.meta?.field_name}`,
          422, // Unprocessable Entity
        );

      case "P2025":
        // record not found
        // e.g. update/delete on non-existent record
        return new AppError(
          err.meta?.cause || "Record not found",
          404, // Not Found
        );

      case "P2014":
        // relation violation
        return new AppError("This operation violates a required relation", 422);

      default:
        // known prisma error but not mapped
        // log it but send generic message to client
        logger.error("Unmapped Prisma error", {
          code: err.code,
          meta: err.meta,
        });
        return new AppError("A database error occurred", 500);
    }
  }

  // Prisma validation errors (schema mismatch)
  if (err instanceof Prisma.PrismaClientValidationError) {
    return new AppError("Invalid data provided", 400);
  }

  // Prisma connection errors (database unreachable)
  if (
    err instanceof Prisma.PrismaClientInitializationError ||
    err instanceof Prisma.PrismaClientRustPanicError
  ) {
    // these are genuine server faults - log full details
    logger.error("Database connection error", {
      message: err.message,
      stack: err.stack,
    });
    return new AppError("Service temporarily unavailable", 503);
  }

  return null; // not a prisma error, return null
};

/**
 * Global Error Handler Middleware
 * Handles all errors thrown in the application
 * Must have 4 parameters (err, req, res, next) for Express to recognize it as error middleware
 */
const errorHandler = (err, req, res, next) => {
  // check if it's a prisma error and convert it
  const prismaError = handlePrismaError(err);
  if (prismaError) {
    err = prismaError;
  }

  const isOperationalError = err instanceof AppError;
  const statusCode = err.statusCode || err.status || 500;

  if (isOperationalError) {
    // 4XX errors - expected, bad client request
    // log as warning, not error
    logger.warn("Operational error", {
      statusCode,
      message: err.message,
      url: req.url,
      method: req.method,
    });
  } else {
    // 5XX errors - unexpected, genuine server fault
    // log full details for debugging
    logger.error("Unexpected server error", {
      statusCode,
      message: err.message,
      stack: err.stack,
      url: req.url,
      method: req.method,
    });
  }

  // prepare response
  const errorResponse = {
    error: true,
    message: isOperationalError
      ? err.message // safe to show client
      : "Oops! Something went wrong", // hide internal details from client
    ...(config.nodeEnv === "development" && {
      stack: err.stack,
      details: err,
    }),
  };

  res.status(statusCode).json(errorResponse);
};;

module.exports = errorHandler;
