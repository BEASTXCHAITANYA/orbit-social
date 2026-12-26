import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { signToken } from '../middleware/auth.js';
import { HttpError } from '../utils/HttpError.js';
import { asText, parseSignup } from '../utils/validate.js';

const toSession = (user) => ({
  token: signToken(user),
  user: { _id: user._id, username: user.username, email: user.email },
});

export async function signup(req, res) {
  const { username, email, password } = parseSignup(req.body);
  const passwordHash = await bcrypt.hash(password, 10);
  // Duplicates are caught by the unique indexes and turned into a 409.
  const user = await User.create({ username, email, passwordHash });
  res.status(201).json(toSession(user));
}

export async function login(req, res) {
  const email = asText(req.body?.email).toLowerCase();
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  const user = await User.findOne({ email }).select('+passwordHash');
  const valid = user && (await bcrypt.compare(password, user.passwordHash));
  // Same message either way, so the form does not reveal which emails exist.
  if (!valid) throw new HttpError(401, 'Incorrect email or password.');

  res.json(toSession(user));
}

export async function me(req, res) {
  const user = await User.findById(req.user._id);
  if (!user) throw new HttpError(401, 'This account no longer exists.');
  res.json({ user: { _id: user._id, username: user.username, email: user.email } });
}
