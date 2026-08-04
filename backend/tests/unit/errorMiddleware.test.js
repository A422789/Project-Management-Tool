import { errorHandler } from '../../src/middlewares/errorMiddleware.js';
import { AppError, ValidationError } from '../../src/utils/customErrors.js';

describe('Error Middleware - errorHandler', () => {
  let req;
  let res;
  let next;

  beforeEach(() => {
    req = {};
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis()
    };
    next = jest.fn();
  });

  test('should handle Mongoose CastError (invalid ObjectId format)', () => {
    const castError = new Error('Cast to ObjectId failed');
    castError.name = 'CastError';
    castError.path = '_id';

    errorHandler(castError, req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
      success: false,
      message: 'Invalid format for field _id'
    }));
  });

  test('should handle Mongoose Duplicate Key Error (code 11000)', () => {
    const duplicateKeyError = new Error('Duplicate key error');
    duplicateKeyError.code = 11000;
    duplicateKeyError.keyValue = { email: 'test@example.com' };

    errorHandler(duplicateKeyError, req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
      success: false,
      message: 'Email already exists'
    }));
  });

  test('should handle custom AppError', () => {
    const appError = new AppError('Resource not found', 404);

    errorHandler(appError, req, res, next);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
      success: false,
      message: 'Resource not found'
    }));
  });

  test('should handle validation errors with validation error details array', () => {
    const validationErrorsList = { username: 'Username is required' };
    const validationError = new ValidationError(validationErrorsList);

    errorHandler(validationError, req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
      success: false,
      message: 'Validation failed',
      errors: validationErrorsList
    }));
  });

  test('should handle Mongoose ValidationError', () => {
    const mongooseValidationError = new Error('Validation failed');
    mongooseValidationError.name = 'ValidationError';
    mongooseValidationError.errors = {
      title: { message: 'Title is required' }
    };

    errorHandler(mongooseValidationError, req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
      success: false,
      message: 'Title is required'
    }));
  });

  test('should handle JWT JsonWebTokenError', () => {
    const jwtError = new Error('jwt malformed');
    jwtError.name = 'JsonWebTokenError';

    errorHandler(jwtError, req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
      success: false,
      message: 'Invalid token. Please log in again.'
    }));
  });

  test('should handle JWT TokenExpiredError', () => {
    const jwtExpiredError = new Error('jwt expired');
    jwtExpiredError.name = 'TokenExpiredError';

    errorHandler(jwtExpiredError, req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
      success: false,
      message: 'Token has expired. Please log in again.'
    }));
  });

  test('should handle generic/unexpected errors as 500 in production', () => {
    process.env.NODE_ENV = 'production';
    const unexpectedError = new Error('Database crash');

    errorHandler(unexpectedError, req, res, next);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: 'Internal Server Error',
      stack: null
    });
  });

  test('should show details for unexpected errors in development', () => {
    process.env.NODE_ENV = 'development';
    const unexpectedError = new Error('Database crash');

    errorHandler(unexpectedError, req, res, next);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
      success: false,
      message: 'Database crash'
    }));
  });
});
