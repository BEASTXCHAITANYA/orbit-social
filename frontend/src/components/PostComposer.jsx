import CloseRounded from '@mui/icons-material/CloseRounded';
import PhotoCameraRounded from '@mui/icons-material/PhotoCameraRounded';
import SendRounded from '@mui/icons-material/SendRounded';
import { Box, Button, Card, IconButton, InputBase, Typography } from '@mui/material';
import { useEffect, useRef, useState } from 'react';
import { api } from '../api/client.js';
import { useNotify } from '../context/NotifyContext.jsx';
import { prepareImage } from '../utils/image.js';

const MAX_LENGTH = 1000;

/** Form for a new post. Text and image are both optional, but one is needed. */
export default function PostComposer({ inputRef, onCreated }) {
  const notify = useNotify();
  const fileInput = useRef(null);
  const [text, setText] = useState('');
  const [image, setImage] = useState(null); // { file, preview }
  const [busy, setBusy] = useState(false);

  // Frees the preview's memory when it is replaced, removed or unmounted.
  useEffect(() => () => image && URL.revokeObjectURL(image.preview), [image]);

  const chooseImage = async (event) => {
    const [file] = event.target.files;
    event.target.value = ''; // allows picking the same file again
    if (!file) return;
    try {
      const ready = await prepareImage(file);
      setImage({ file: ready, preview: URL.createObjectURL(ready) });
    } catch (error) {
      notify(error.message);
    }
  };

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    try {
      const { post } = await api.createPost({ text: text.trim(), image: image?.file });
      setText('');
      setImage(null);
      onCreated(post);
    } catch (error) {
      notify(error.message);
    } finally {
      setBusy(false);
    }
  };

  const remaining = MAX_LENGTH - text.length;

  return (
    <Card component="form" onSubmit={submit} sx={{ p: 2 }}>
      <Typography variant="h2">Create post</Typography>
      <InputBase
        inputRef={inputRef}
        multiline
        minRows={2}
        maxRows={8}
        fullWidth
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder="What's on your mind?"
        slotProps={{ input: { 'aria-label': 'Post text', maxLength: MAX_LENGTH } }}
        sx={{ my: 1, fontSize: 16 }}
      />

      {image && (
        <Box sx={{ position: 'relative', mb: 1.5 }}>
          <Box
            component="img"
            src={image.preview}
            alt="Selected"
            sx={{ display: 'block', width: '100%', maxHeight: 320, objectFit: 'contain', bgcolor: 'background.default', borderRadius: 1 }}
          />
          <IconButton
            aria-label="Remove image"
            onClick={() => setImage(null)}
            sx={{ position: 'absolute', top: 8, right: 8, bgcolor: 'rgba(20,33,61,.75)', color: '#fff', '&:hover': { bgcolor: '#14213d' } }}
          >
            <CloseRounded />
          </IconButton>
        </Box>
      )}

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, borderTop: 1, borderColor: 'divider', pt: 1.5 }}>
        <input ref={fileInput} type="file" accept="image/*" hidden onChange={chooseImage} />
        <Button startIcon={<PhotoCameraRounded />} onClick={() => fileInput.current.click()} disabled={busy}>
          {image ? 'Change photo' : 'Photo'}
        </Button>
        <Typography variant="body2" sx={{ ml: 'auto', color: 'text.secondary' }}>
          {remaining <= 100 && `${remaining} left`}
        </Typography>
        <Button
          type="submit"
          variant="contained"
          endIcon={<SendRounded />}
          loading={busy}
          loadingPosition="end"
          disabled={!text.trim() && !image}
        >
          Post
        </Button>
      </Box>
    </Card>
  );
}
