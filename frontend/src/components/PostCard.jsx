import ChatBubbleOutlineRounded from '@mui/icons-material/ChatBubbleOutlineRounded';
import DeleteOutlineRounded from '@mui/icons-material/DeleteOutlineRounded';
import FavoriteBorderRounded from '@mui/icons-material/FavoriteBorderRounded';
import FavoriteRounded from '@mui/icons-material/FavoriteRounded';
import PeopleOutlineRounded from '@mui/icons-material/PeopleOutlineRounded';
import { Box, Button, Card, Collapse, IconButton, Tooltip, Typography } from '@mui/material';
import { memo, useCallback, useRef, useState } from 'react';
import { api, assetUrl } from '../api/client.js';
import { useNotify } from '../context/NotifyContext.jsx';
import { fullDate } from '../utils/time.js';
import CommentSection from './CommentSection.jsx';
import ConfirmDialog from './ConfirmDialog.jsx';
import LikesDialog from './LikesDialog.jsx';
import PostText from './PostText.jsx';
import UserAvatar from './UserAvatar.jsx';

const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;
const actionStyle = { color: 'text.secondary', fontSize: 15, minWidth: 0, px: 1 };

function PostCard({ post, user, onUpdate, onRemove, onLoginNeeded }) {
  const notify = useNotify();
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [likesOpen, setLikesOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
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
    setDeleting(true);
    try {
      await api.deletePost(post._id);
      onRemove(post._id);
      notify('Post deleted.', 'success');
    } catch (error) {
      setDeleting(false);
      setConfirming(false);
      notify(error.message);
    }
  };

  return (
    <Card component="article" aria-label={`Post by ${post.author.username}`}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, p: 1.5, pb: 1.25 }}>
        <UserAvatar username={post.author.username} />
        <Box sx={{ flexGrow: 1, minWidth: 0 }}>
          <Typography component="h2" noWrap sx={{ fontWeight: 700, lineHeight: 1.25 }}>
            {post.author.username}
          </Typography>
          <Typography
            component="time"
            dateTime={post.createdAt}
            sx={{ fontSize: 13, color: 'text.secondary' }}
          >
            {fullDate(post.createdAt)}
          </Typography>
        </Box>
        {user?._id === post.author._id && (
          <Tooltip title="Delete post">
            <IconButton onClick={() => setConfirming(true)} aria-label="Delete post">
              <DeleteOutlineRounded />
            </IconButton>
          </Tooltip>
        )}
      </Box>

      {post.text && <PostText text={post.text} />}
      {post.imageUrl && (
        <Box
          component="img"
          src={assetUrl(post.imageUrl)}
          alt={`Shared by ${post.author.username}`}
          loading="lazy"
          // Known dimensions let the browser reserve space, so the feed does not jump.
          width={post.imageWidth ?? undefined}
          height={post.imageHeight ?? undefined}
          sx={{ display: 'block', width: 'calc(100% - 24px)', height: 'auto', mx: 1.5, mb: 1.25, minHeight: 160, maxHeight: 520, objectFit: 'contain', bgcolor: '#f1f3f7', borderRadius: 1 }}
        />
      )}

      {/* Three evenly spread actions under a thin line, as on TaskPlanet. */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mx: 1.5, py: 0.5, borderTop: 1, borderColor: 'divider' }}>
        <Button
          onClick={toggleLike}
          aria-label={`Like, ${plural(post.likesCount, 'like')}`}
          aria-pressed={post.likedByMe}
          startIcon={post.likedByMe ? <FavoriteRounded /> : <FavoriteBorderRounded />}
          sx={{ ...actionStyle, color: post.likedByMe ? 'secondary.main' : 'text.secondary' }}
        >
          {post.likesCount}
        </Button>
        <Button
          onClick={() => setCommentsOpen((open) => !open)}
          aria-label={`Comments, ${plural(post.commentsCount, 'comment')}`}
          aria-expanded={commentsOpen}
          startIcon={<ChatBubbleOutlineRounded />}
          sx={actionStyle}
        >
          {post.commentsCount}
        </Button>
        <Button
          onClick={() => setLikesOpen(true)}
          disabled={!post.likesCount}
          startIcon={<PeopleOutlineRounded />}
          sx={actionStyle}
        >
          Liked by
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
      {confirming && (
        <ConfirmDialog
          title="Delete this post?"
          message="Its likes and comments will be deleted too. This cannot be undone."
          action="Delete"
          busy={deleting}
          onConfirm={remove}
          onClose={() => setConfirming(false)}
        />
      )}
      {likesOpen && <LikesDialog postId={post._id} onClose={closeLikes} />}
    </Card>
  );
}

// Liking one post should not re-render every other card.
export default memo(PostCard);
