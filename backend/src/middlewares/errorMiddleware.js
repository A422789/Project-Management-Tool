import { AppError, ValidationError } from '../utils/customErrors.js';
import logger from '../utils/logger.js';

export const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message;
  let errors = undefined;

  // Log error stack trace using winston
  logger.error(err.message, { stack: err.stack });

  // 1. Handle Mongoose Bad ObjectId (CastError)
  if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid format for field ${err.path}`;
  }

  // 2. Handle Mongoose Duplicate Key Error (code 11000)
  else if (err.code === 11000) {
    statusCode = 400;
    const field = err.keyValue ? Object.keys(err.keyValue)[0] : 'field';
    message = `${field.charAt(0).toUpperCase() + field.slice(1)} already exists`;
  }

  // 3. Handle Mongoose Validation Error
  else if (err.name === 'ValidationError' && !err.isOperational) {
    statusCode = 400;
    message = Object.values(err.errors).map(val => val.message).join(', ');
  }

  // 4. Handle JWT validation errors if they bubble up
  else if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid token. Please log in again.';
  }
  else if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Token has expired. Please log in again.';
  }

  // 5. Handle Custom Operational Errors
  else if (err instanceof AppError) {
    if (err instanceof ValidationError) {
      errors = err.errors;
    }
  } 
  
  // 6. Generic/Programming Unexpected Errors (hide in production)
  else {
    if (process.env.NODE_ENV === 'production') {
      statusCode = 500;
      message = 'Internal Server Error';
    }
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(errors && { errors }),
    stack: process.env.NODE_ENV === 'production' ? null : err.stack,
  });
};
