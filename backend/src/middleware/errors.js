import { HttpError } from '../utils/HttpError.js';

export function notFound(_req, _res, next) {
  next(new HttpError(404, 'Route not found.'));
}

// Express identifies error handlers by their four arguments.
export function errorHandler(err, _req, res, _next) {
  let { status, message } = err;

  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern ?? {})[0] ?? 'value';
    status = 409;
    message = `That ${field} is already registered.`;
  } else if (err.code === 'LIMIT_FILE_SIZE') {
    status = 413;
    message = 'Image must be smaller than 2 MB.';
  } else if (err.name === 'MulterError') {
    status = 400;
    message = 'The upload could not be read.';
  } else if (err.type === 'entity.parse.failed') {
    message = 'The request body is not valid JSON.';
  }

  if (!status || status >= 500) {
    console.error(err);
    status = 500;
    message = 'Something went wrong. Please try again.';
  }
  res.status(status).json({ message });
}
