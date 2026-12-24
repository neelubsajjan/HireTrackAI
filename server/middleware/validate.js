import { validationResult } from 'express-validator';

export function validateRequest(req, res, next) {
  const errors = req.validationErrors;
  if (errors?.length) {
    return res.status(422).json({
      message: 'Please check the highlighted fields.',
      errors: errors.map(({ path, msg }) => ({ field: path, message: msg }))
    });
  }
  return next();
}

export function collectValidation(req, res, next) {
  req.validationErrors = validationResult(req).array();
  next();
}
