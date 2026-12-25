import { validationResult } from 'express-validator';
import ApiError from '../utils/apiError.js';

export const validate = (req, _res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const details = errors.array().map((err) => ({
      field: err.path || err.param,
      message: err.msg,
    }));
    return next(ApiError.badRequest(details[0].message, details, 'VALIDATION_ERROR'));
  }
  return next();
};

export default validate;
