import ChatBubbleOutlineRounded from '@mui/icons-material/ChatBubbleOutlineRounded';
import DeleteOutlineRounded from '@mui/icons-material/DeleteOutlineRounded';
import FavoriteBorderRounded from '@mui/icons-material/FavoriteBorderRounded';
import FavoriteRounded from '@mui/icons-material/FavoriteRounded';
import { Box, Button, Card, Collapse, IconButton, Tooltip, Typography } from '@mui/material';
import { memo, useCallback, useRef, useState } from 'react';
import { api, assetUrl } from '../api/client.js';
import { useNotify } from '../context/NotifyContext.jsx';
import { timeAgo } from '../utils/time.js';
import CommentSection from './CommentSection.jsx';
import LikesDialog from './LikesDialog.jsx';
import UserAvatar from './UserAvatar.jsx';

const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;

function PostCard({ post, user, onUpdate, onRemove, onLoginNeeded }) {
  const notify = useNotify();
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [likesOpen, setLikesOpen] = useState(false);
  const likePending = useRef(false);
  const closeLikes = useCallback(() => setLikesOpen(false), []);

  // Optimistic: the heart changes at once and is put back if the request fails.
  const toggleLike = async () => {
    if (!user) return onLoginNeeded();
    if (likePending.current) return undefined;
    likePending.current = true;

    const { likedByMe, likesCount } = post;
    onUpdate(post._id, { likedByMe: !likedByMe, likesCount: likesCount + (likedByMe ? -1 : 1) });
    try {
      onUpdate(post._id, await api.setLike(post._id, !likedByMe));
    } catch (error) {
      onUpdate(post._id, { likedByMe, likesCount });
      notify(error.message);
    } finally {
      likePending.current = false;
    }
    return undefined;
  };

  const remove = async () => {
    if (!window.confirm('Delete this post? This cannot be undone.')) return;
    try {
      await api.deletePost(post._id);
      onRemove(post._id);
    } catch (error) {
      notify(error.message);
    }
  };

  return (
    <Card component="article" aria-label={`Post by ${post.author.username}`}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, p: 2, pb: 1.25 }}>
        <UserAvatar username={post.author.username} />
        <Box sx={{ flexGrow: 1, minWidth: 0 }}>
          <Typography noWrap sx={{ fontWeight: 800, lineHeight: 1.25 }}>
            {post.author.username}
          </Typography>
          <Typography
            component="time"
            dateTime={post.createdAt}
            title={new Date(post.createdAt).toLocaleString()}
            sx={{ fontSize: 13, color: 'text.secondary' }}
          >
            {timeAgo(post.createdAt)}
          </Typography>
        </Box>
        {user?._id === post.author._id && (
          <Tooltip title="Delete post">
            <IconButton onClick={remove} aria-label="Delete post">
              <DeleteOutlineRounded />
            </IconButton>
          </Tooltip>
        )}
      </Box>

      {post.text && (
        <Typography sx={{ px: 2, pb: 1.5, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
          {post.text}
        </Typography>
      )}
      {post.imageUrl && (
        <Box
          component="img"
          src={assetUrl(post.imageUrl)}
          alt={`Shared by ${post.author.username}`}
          loading="lazy"
          sx={{ display: 'block', width: '100%', minHeight: 160, maxHeight: 520, objectFit: 'contain', bgcolor: 'background.default' }}
        />
      )}

      <Box sx={{ display: 'flex', gap: 0.5, px: 1, py: 0.75 }}>
        <Tooltip title={post.likedByMe ? 'Unlike' : 'Like'}>
          <IconButton
            onClick={toggleLike}
            aria-label="Like"
            aria-pressed={post.likedByMe}
            sx={{ color: post.likedByMe ? 'secondary.main' : 'text.secondary' }}
          >
            {post.likedByMe ? <FavoriteRounded /> : <FavoriteBorderRounded />}
          </IconButton>
        </Tooltip>
        <Button
          onClick={() => setLikesOpen(true)}
          disabled={!post.likesCount}
          sx={{ color: 'text.primary', minWidth: 0, px: 1, '&.Mui-disabled': { color: 'text.secondary' } }}
        >
          {plural(post.likesCount, 'like')}
        </Button>
        <Button
          onClick={() => setCommentsOpen((open) => !open)}
          aria-expanded={commentsOpen}
          startIcon={<ChatBubbleOutlineRounded />}
          sx={{ color: 'text.primary', px: 1.5 }}
        >
          {plural(post.commentsCount, 'comment')}
        </Button>
      </Box>

      <Collapse in={commentsOpen} unmountOnExit>
        <CommentSection
          post={post}
          user={user}
          onLoginNeeded={onLoginNeeded}
          onCountChange={(commentsCount) => onUpdate(post._id, { commentsCount })}
        />
      </Collapse>
      {likesOpen && <LikesDialog postId={post._id} onClose={closeLikes} />}
    </Card>
  );
}

// Liking one post should not re-render every other card.
export default memo(PostCard);
