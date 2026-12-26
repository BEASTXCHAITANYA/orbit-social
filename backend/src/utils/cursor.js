import mongoose from 'mongoose';
import { HttpError } from './HttpError.js';

/** Feed orderings and the counter each one sorts by (latest uses _id alone). */
export const SORT_FIELDS = { latest: null, likes: 'likesCount', comments: 'commentsCount' };

/**
 * Cursor pagination: each page starts right after the last post already seen.
 * Unlike skip/limit it stays fast on deep pages, and new posts arriving at the
 * top do not push duplicates into the next page.
 * Format: "<id>" for latest, "<count>_<id>" for the counted orderings.
 */
export function encodeCursor(sort, post) {
  const field = SORT_FIELDS[sort];
  return field ? `${post[field]}_${post._id}` : String(post._id);
}

export function buildCursorFilter(sort, cursor) {
  if (!cursor) return {};
  const field = SORT_FIELDS[sort];
  const [id, count] = String(cursor).split('_').reverse();
  const value = Number(count);
  if (!mongoose.isValidObjectId(id) || (field && !Number.isInteger(value))) {
    throw new HttpError(400, 'Invalid cursor.');
  }
  if (!field) return { _id: { $lt: id } };
  return { $or: [{ [field]: { $lt: value } }, { [field]: value, _id: { $lt: id } }] };
}
