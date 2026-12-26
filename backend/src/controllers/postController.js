import { Post } from '../models/Post.js';
import { HttpError } from '../utils/HttpError.js';
import { detectImageType } from '../utils/imageType.js';
import { asText, assertId, clampInt } from '../utils/validate.js';
import { buildCursorFilter, encodeCursor, SORT_FIELDS } from '../utils/cursor.js';

const MAX_POST_LENGTH = 1000;
const MAX_COMMENT_LENGTH = 500;

/** Shape sent to the client: no image bytes and no full like/comment arrays. */
const toFeedItem = (post, likedByMe) => ({
  _id: post._id,
  author: post.author,
  text: post.text,
  imageUrl: post.image?.contentType ? `/api/posts/${post._id}/image` : null,
  // Sent by the browser and used only to reserve space, so older posts may lack it.
  imageWidth: post.image?.width ?? null,
  imageHeight: post.image?.height ?? null,
  likesCount: post.likesCount,
  commentsCount: post.commentsCount,
  likedByMe,
  createdAt: post.createdAt,
});

/** GET /api/posts?sort=latest|likes|comments&author=<id>&cursor=<c>&limit=<n> */
export async function listPosts(req, res) {
  const sort = Object.hasOwn(SORT_FIELDS, req.query.sort) ? req.query.sort : 'latest';
  const limit = clampInt(req.query.limit, 10, 1, 30);
  const filter = buildCursorFilter(sort, req.query.cursor);

  if (req.query.author) {
    assertId(req.query.author, 'User');
    filter['author._id'] = req.query.author;
  }

  const field = SORT_FIELDS[sort];
  // One extra row tells us whether another page exists without a count query.
  const rows = await Post.find(filter)
    .select('-image.data -likes -comments')
    .sort(field ? { [field]: -1, _id: -1 } : { _id: -1 })
    .limit(limit + 1)
    .lean();
  const page = rows.slice(0, limit);

  const liked = new Set();
  if (req.user && page.length) {
    const ids = await Post.distinct('_id', {
      _id: { $in: page.map((post) => post._id) },
      'likes.user': req.user._id,
    });
    ids.forEach((id) => liked.add(String(id)));
  }

  res.json({
    posts: page.map((post) => toFeedItem(post, liked.has(String(post._id)))),
    nextCursor: rows.length > limit ? encodeCursor(sort, page.at(-1)) : null,
  });
}

/** POST /api/posts (multipart): text, image, or both */
export async function createPost(req, res) {
  const text = asText(req.body?.text);
  if (!text && !req.file) throw new HttpError(400, 'Add some text or an image to post.');
  if (text.length > MAX_POST_LENGTH) {
    throw new HttpError(400, `Posts can be up to ${MAX_POST_LENGTH} characters.`);
  }

  let image;
  if (req.file) {
    const contentType = detectImageType(req.file.buffer);
    if (!contentType) throw new HttpError(400, 'Use a JPEG, PNG, WebP or GIF image.');
    image = {
      data: req.file.buffer,
      contentType,
      width: clampInt(req.body.width, undefined, 1, 10000),
      height: clampInt(req.body.height, undefined, 1, 10000),
    };
  }

  const post = await Post.create({ author: req.user, text, image });
  res.status(201).json({ post: toFeedItem(post, false) });
}

/** GET /api/posts/:id/image */
export async function getImage(req, res) {
  assertId(req.params.id);
  const post = await Post.findById(req.params.id).select('image');
  if (!post?.image?.data) throw new HttpError(404, 'Image not found.');
  // A post's image never changes, so browsers may keep it for good.
  res
    .set('Cache-Control', 'public, max-age=31536000, immutable')
    .type(post.image.contentType)
    .send(post.image.data);
}

/** DELETE /api/posts/:id (author only) */
export async function deletePost(req, res) {
  assertId(req.params.id);
  const { deletedCount } = await Post.deleteOne({
    _id: req.params.id,
    'author._id': req.user._id,
  });
  if (!deletedCount) throw new HttpError(404, 'Post not found, or it is not yours to delete.');
  res.status(204).end();
}

/**
 * PUT and DELETE /api/posts/:id/like. Both are idempotent: the filter only
 * matches when the like is absent (or present), so the array and the counter
 * change together and a double click cannot count twice.
 */
export async function setLike(req, res) {
  const { id } = req.params;
  assertId(id);
  const like = req.method === 'PUT';
  const { _id: user, username } = req.user;

  await Post.updateOne(
    { _id: id, 'likes.user': like ? { $ne: user } : user },
    like
      ? { $push: { likes: { user, username } }, $inc: { likesCount: 1 } }
      : { $pull: { likes: { user } }, $inc: { likesCount: -1 } },
    { timestamps: false },
  );

  const post = await Post.findById(id).select('likesCount').lean();
  if (!post) throw new HttpError(404, 'Post not found.');
  res.json({ likesCount: post.likesCount, likedByMe: like });
}

/** GET /api/posts/:id/likes: usernames, most recent first */
export async function listLikes(req, res) {
  assertId(req.params.id);
  const post = await Post.findById(req.params.id).select({ likes: { $slice: -100 } }).lean();
  if (!post) throw new HttpError(404, 'Post not found.');
  res.json({ likes: post.likes.reverse(), total: post.likesCount });
}

/** GET /api/posts/:id/comments?offset=<already loaded>: newest page, oldest first */
export async function listComments(req, res) {
  const { id } = req.params;
  assertId(id);
  const offset = clampInt(req.query.offset, 0, 0, Number.MAX_SAFE_INTEGER);
  const limit = 10;

  const head = await Post.findById(id).select('commentsCount').lean();
  if (!head) throw new HttpError(404, 'Post not found.');

  const end = Math.max(head.commentsCount - offset, 0);
  const start = Math.max(end - limit, 0);
  let comments = [];
  if (end > start) {
    const post = await Post.findById(id)
      .select({ comments: { $slice: [start, end - start] } })
      .lean();
    comments = post?.comments ?? [];
  }
  res.json({ comments, hasMore: start > 0 });
}

/** POST /api/posts/:id/comments */
export async function addComment(req, res) {
  const { id } = req.params;
  assertId(id);
  const text = asText(req.body?.text);
  if (!text) throw new HttpError(400, 'Write a comment first.');
  if (text.length > MAX_COMMENT_LENGTH) {
    throw new HttpError(400, `Comments can be up to ${MAX_COMMENT_LENGTH} characters.`);
  }

  const post = await Post.findByIdAndUpdate(
    id,
    {
      $push: { comments: { user: req.user._id, username: req.user.username, text } },
      $inc: { commentsCount: 1 },
    },
    { returnDocument: 'after', timestamps: false },
  )
    .select({ commentsCount: 1, comments: { $slice: -1 } })
    .lean();
  if (!post) throw new HttpError(404, 'Post not found.');
  res.status(201).json({ comment: post.comments[0], commentsCount: post.commentsCount });
}
