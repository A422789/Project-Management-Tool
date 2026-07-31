import { ValidationError } from '../utils/customErrors.js';

export const validateRequest = (schema) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true // Strips unknown fields (sanitization)
    });

    if (error) {
      const errorDetails = error.details.map((detail) => ({
        field: detail.path.join('.'),
        message: detail.message.replace(/['"]/g, '')
      }));
      return next(new ValidationError(errorDetails));
    }

    req.body = value;
    next();
  };
};
