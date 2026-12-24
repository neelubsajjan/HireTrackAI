export function notFound(req, res) {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.path}` });
}

export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);
  if (error.name === 'ValidationError') {
    return res.status(422).json({ message: 'The submitted data is invalid.', errors: Object.values(error.errors).map(({ path, message }) => ({ field: path, message })) });
  }
  if (error.code === 11000) return res.status(409).json({ message: 'An account with this email already exists.' });
  if (error.name === 'CastError') return res.status(400).json({ message: 'The requested resource ID is invalid.' });
  const status = Number.isInteger(error.status) ? error.status : 500;
  if (status >= 500 && status !== 502 && status !== 503) console.error(error);
  if (status >= 500 && status !== 502 && status !== 503) {
    return res.status(status).json({ message: 'Something went wrong. Please try again.' });
  }
  return res.status(status).json({ message: error.message || 'Something went wrong. Please try again.' });
}
