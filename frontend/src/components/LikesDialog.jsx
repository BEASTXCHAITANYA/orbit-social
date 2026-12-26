import CloseRounded from '@mui/icons-material/CloseRounded';
import { Box, Dialog, DialogContent, DialogTitle, IconButton, Skeleton, Typography } from '@mui/material';
import { useEffect, useState } from 'react';
import { api } from '../api/client.js';
import { useNotify } from '../context/NotifyContext.jsx';
import UserAvatar from './UserAvatar.jsx';

/** Lists the usernames of people who liked a post. */
export default function LikesDialog({ postId, onClose }) {
  const notify = useNotify();
  const [data, setData] = useState(null);

  useEffect(() => {
    let active = true;
    api
      .listLikes(postId)
      .then((result) => active && setData(result))
      .catch((error) => {
        if (!active) return;
        notify(error.message);
        onClose();
      });
    return () => {
      active = false;
    };
  }, [postId, notify, onClose]);

  const hidden = data ? data.total - data.likes.length : 0;

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="xs">
      <DialogTitle sx={{ fontWeight: 700 }}>Liked by</DialogTitle>
      <IconButton onClick={onClose} aria-label="Close" sx={{ position: 'absolute', top: 10, right: 10 }}>
        <CloseRounded />
      </IconButton>
      <DialogContent sx={{ display: 'grid', gap: 1.5 }}>
        {!data && <Skeleton variant="rounded" height={40} />}
        {data?.likes.map((like) => (
          <Box key={like.user} sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <UserAvatar username={like.username} size={36} />
            <Typography sx={{ fontWeight: 700 }}>{like.username}</Typography>
          </Box>
        ))}
        {data?.likes.length === 0 && <Typography>No likes yet.</Typography>}
        {hidden > 0 && <Typography sx={{ color: 'text.secondary' }}>and {hidden} more</Typography>}
      </DialogContent>
    </Dialog>
  );
}
