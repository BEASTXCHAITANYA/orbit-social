import mongoose from 'mongoose';
import { HttpError } from './HttpError.js';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME = /^[a-zA-Z0-9_]{3,20}$/;

// Anything that is not a string becomes '', so objects such as {"$ne": null}
// can never reach a MongoDB query.
export const asText = (value) => (typeof value === 'string' ? value.trim() : '');

export function parseSignup(body = {}) {
  const username = asText(body.username);
  const email = asText(body.email).toLowerCase();
  const password = typeof body.password === 'string' ? body.password : '';

  if (!USERNAME.test(username)) {
    throw new HttpError(400, 'Username must be 3–20 letters, numbers or underscores.');
  }
  if (!EMAIL.test(email) || email.length > 254) {
    throw new HttpError(400, 'Enter a valid email address.');
  }
  if (password.length < 8) throw new HttpError(400, 'Password must be at least 8 characters.');
  // bcrypt ignores everything after 72 bytes, so reject rather than truncate.
  if (Buffer.byteLength(password) > 72) throw new HttpError(400, 'Password is too long.');

  return { username, email, password };
}

export function assertId(id, label = 'Post') {
  if (!mongoose.isValidObjectId(id)) throw new HttpError(404, `${label} not found.`);
}

export function clampInt(value, fallback, min, max) {
  const number = Number.parseInt(value, 10);
  return Number.isNaN(number) ? fallback : Math.min(Math.max(number, min), max);
}
