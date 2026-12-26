import mongoose from 'mongoose';

const { ObjectId } = mongoose.Schema.Types;

// The brief allows only two collections, so likes, comments and the image are
// embedded in the post. Usernames are stored alongside ids, which lets the feed
// render without joining the users collection.
const likeSchema = new mongoose.Schema(
  { user: { type: ObjectId, required: true }, username: { type: String, required: true } },
  { _id: false },
);

const commentSchema = new mongoose.Schema({
  user: { type: ObjectId, required: true },
  username: { type: String, required: true },
  text: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});

const postSchema = new mongoose.Schema(
  {
    author: {
      _id: { type: ObjectId, ref: 'User', required: true },
      username: { type: String, required: true },
    },
    text: { type: String, default: '' },
    image: { data: Buffer, contentType: String, width: Number, height: Number },
    likes: [likeSchema],
    comments: [commentSchema],
    // Kept in step with the arrays by atomic updates; needed for indexed sorting.
    likesCount: { type: Number, default: 0 },
    commentsCount: { type: Number, default: 0 },
  },
  { timestamps: true },
);

// One index per feed ordering. _id breaks ties and is itself chronological.
postSchema.index({ likesCount: -1, _id: -1 });
postSchema.index({ commentsCount: -1, _id: -1 });
postSchema.index({ 'author._id': 1, _id: -1 });

export const Post = mongoose.model('Post', postSchema);
