import mongoose from 'mongoose';
import { User } from '../models/User.js';
import { Post } from '../models/Post.js';

export async function connectDb(uri) {
  await mongoose.connect(uri);
  // Wait for indexes so the unique username/email rules hold from the first signup.
  await Promise.all([User.init(), Post.init()]);
}
