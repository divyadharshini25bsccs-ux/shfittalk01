import env from '../config/env.js';
import ApiError from '../utils/apiError.js';

export const notFoundHandler = (req, _res, next) => {
  next(ApiError.notFound(`Endpoint not found: ${req.method} ${req.originalUrl}`));
};

export const errorHandler = (err, _req, res, _next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'An unexpected error occurred. Please try again.';
  let code = err.code || 'INTERNAL_ERROR';
  let details = err.details || null;

  // Mongoose invalid ObjectId
  if (err.name === 'CastError') {
    statusCode = 400;
    message = 'Invalid resource identifier.';
    code = 'INVALID_ID';
    details = null;
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    statusCode = 400;
    details = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message,
    }));
    message = details[0]?.message || 'Validation failed.';
    code = 'VALIDATION_ERROR';
  }

  // Mongo duplicate key error
  if (err.code === 11000) {
    statusCode = 409;
    const dupField = Object.keys(err.keyPattern || {})[0] || 'field';
    message =
      dupField === 'email'
        ? 'An account with this email already exists.'
        : `This ${dupField} is already in use.`;
    code = 'DUPLICATE_KEY';
    details = null;
  }

  // Log unexpected errors without sensitive payloads
  if (statusCode >= 500) {
    console.error(`[ERROR] ${statusCode} ${code}: ${err.message}`);
  }

  const response = {
    success: false,
    message: statusCode >= 500 && env.isProduction ? 'Something went wrong on our side.' : message,
    code,
  };

  if (details) {
    response.errors = details;
  }

  if (!env.isProduction && statusCode >= 500) {
    response.stack = err.stack;
  }

  res.status(statusCode).json(response);
};
