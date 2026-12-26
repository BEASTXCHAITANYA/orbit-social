import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { HttpError } from '../utils/HttpError.js';

export const signToken = (user) =>
  jwt.sign({ username: user.username }, env.jwtSecret, {
    subject: String(user._id),
    expiresIn: env.jwtExpiresIn,
  });

function readUser(req) {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) return null;
  try {
    const payload = jwt.verify(token, env.jwtSecret, { algorithms: ['HS256'] });
    return { _id: payload.sub, username: payload.username };
  } catch {
    return null; // expired or tampered token
  }
}

/** Attaches req.user when a valid token is present; visitors pass through. */
export function optionalAuth(req, _res, next) {
  req.user = readUser(req);
  next();
}

/** Rejects the request unless a valid token is present. */
export function requireAuth(req, _res, next) {
  req.user = readUser(req);
  if (!req.user) throw new HttpError(401, 'Please log in to continue.');
  next();
}
