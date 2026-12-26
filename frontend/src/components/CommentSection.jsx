import SendRounded from '@mui/icons-material/SendRounded';
import { Box, Button, CircularProgress, IconButton, InputBase, Typography } from '@mui/material';
import { useCallback, useEffect, useState } from 'react';
import { api } from '../api/client.js';
import { useNotify } from '../context/NotifyContext.jsx';
import { timeAgo } from '../utils/time.js';
import UserAvatar from './UserAvatar.jsx';

function Comment({ comment }) {
  return (
    <Box sx={{ display: 'flex', gap: 1.25, opacity: comment.pending ? 0.6 : 1 }}>
      <UserAvatar username={comment.username} size={32} />
      <Box sx={{ bgcolor: '#f1f3f7', borderRadius: 1, px: 1.5, py: 1, minWidth: 0 }}>
        <Typography sx={{ fontSize: 14, fontWeight: 800 }}>
          {comment.username}
          <Box component="span" sx={{ ml: 1, fontWeight: 500, color: 'text.secondary' }}>
            {comment.pending ? 'Sending…' : timeAgo(comment.createdAt)}
          </Box>
        </Typography>
        <Typography sx={{ fontSize: 15, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
          {comment.text}
        </Typography>
      </Box>
    </Box>
  );
}

/** Comments for one post, loaded when opened. New ones show before the server replies. */
export default function CommentSection({ post, user, onCountChange, onLoginNeeded }) {
  const notify = useNotify();
  const [comments, setComments] = useState([]);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [text, setText] = useState('');

  const load = useCallback(
    async (offset) => {
      setLoading(true);
      try {
        const page = await api.listComments(post._id, offset);
        setComments((current) => {
          const seen = new Set(current.map((comment) => comment._id));
          return [...page.comments.filter((comment) => !seen.has(comment._id)), ...current];
        });
        setHasMore(page.hasMore);
      } catch (error) {
        notify(error.message);
      } finally {
        setLoading(false);
      }
    },
    [post._id, notify],
  );

  useEffect(() => {
    load(0);
  }, [load]);

  const submit = async (event) => {
    event.preventDefault();
    const body = text.trim();
    if (!body) return;

    const draft = { _id: crypto.randomUUID(), username: user.username, text: body, pending: true };
    const previousCount = post.commentsCount;
    setComments((current) => [...current, draft]);
    setText('');
    onCountChange(previousCount + 1);
    try {
      const saved = await api.addComment(post._id, body);
      setComments((current) => current.map((item) => (item._id === draft._id ? saved.comment : item)));
      onCountChange(saved.commentsCount);
    } catch (error) {
      // Undo the preview and give the text back so nothing is lost.
      setComments((current) => current.filter((item) => item._id !== draft._id));
      setText(body);
      onCountChange(previousCount);
      notify(error.message);
    }
  };

  return (
    <Box sx={{ px: 1.5, pb: 1.5, display: 'grid', gap: 1.5 }}>
      {hasMore && (
        <Button size="small" loading={loading} onClick={() => load(comments.length)} sx={{ justifySelf: 'start' }}>
          View older comments
        </Button>
      )}
      {loading && !comments.length && <CircularProgress size={22} sx={{ justifySelf: 'center' }} />}
      {comments.map((comment) => (
        <Comment key={comment._id} comment={comment} />
      ))}

      {user ? (
        <Box
          component="form"
          onSubmit={submit}
          sx={{ display: 'flex', alignItems: 'center', border: 1, borderColor: 'divider', borderRadius: 999, pl: 2, pr: 0.5 }}
        >
          <InputBase
            fullWidth
            sx={{ minHeight: 44 }}
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder="Add a comment"
            slotProps={{ input: { 'aria-label': 'Add a comment', maxLength: 500 } }}
          />
          <IconButton type="submit" color="primary" aria-label="Send comment" disabled={!text.trim()}>
            <SendRounded />
          </IconButton>
        </Box>
      ) : (
        <Button variant="outlined" onClick={onLoginNeeded}>
          Log in to comment
        </Button>
      )}
    </Box>
  );
}
