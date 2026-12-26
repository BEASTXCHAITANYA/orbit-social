import { Router } from 'express';
import * as posts from '../controllers/postController.js';
import { optionalAuth, requireAuth } from '../middleware/auth.js';
import { uploadImage } from '../middleware/upload.js';

const router = Router();

// Reading is public
router.get('/', optionalAuth, posts.listPosts);
router.get('/:id/image', posts.getImage);
router.get('/:id/likes', posts.listLikes);
router.get('/:id/comments', posts.listComments);

// Writing needs an account
router.post('/', requireAuth, uploadImage, posts.createPost);
router.delete('/:id', requireAuth, posts.deletePost);
router.put('/:id/like', requireAuth, posts.setLike);
router.delete('/:id/like', requireAuth, posts.setLike);
router.post('/:id/comments', requireAuth, posts.addComment);

export default router;
