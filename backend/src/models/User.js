import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true, unique: true },
    // Never returned by default; login opts in with .select('+passwordHash').
    passwordHash: { type: String, required: true, select: false },
  },
  { timestamps: true },
);

// Case-insensitive uniqueness: "Asha" and "asha" cannot both exist.
userSchema.index({ username: 1 }, { unique: true, collation: { locale: 'en', strength: 2 } });

export const User = mongoose.model('User', userSchema);
