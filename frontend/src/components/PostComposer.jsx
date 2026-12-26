import CloseRounded from '@mui/icons-material/CloseRounded';
import ImageOutlined from '@mui/icons-material/ImageOutlined';
import { Box, Button, Card, IconButton, InputBase, Tooltip, Typography } from '@mui/material';
import { useEffect, useRef, useState } from 'react';
import { api } from '../api/client.js';
import { useNotify } from '../context/NotifyContext.jsx';
import { prepareImage } from '../utils/image.js';
import EmojiButton from './EmojiButton.jsx';

const MAX_LENGTH = 1000;

/** Form for a new post. Text and image are both optional, but one is needed. */
export default function PostComposer({ inputRef, onCreated }) {
  const notify = useNotify();
  const fileInput = useRef(null);
  const [text, setText] = useState('');
  const [image, setImage] = useState(null); // { file, width, height, preview }
  const [busy, setBusy] = useState(false);

  // Frees the preview's memory when it is replaced, removed or unmounted.
  useEffect(() => () => image && URL.revokeObjectURL(image.preview), [image]);

  const chooseImage = async (event) => {
    const [file] = event.target.files;
    event.target.value = ''; // allows picking the same file again
    if (!file) return;
    try {
      const ready = await prepareImage(file);
      setImage({ ...ready, preview: URL.createObjectURL(ready.file) });
    } catch (error) {
      notify(error.message);
    }
  };

  // Inserts at the cursor, like typing would.
  const addEmoji = (emoji) => {
    const { selectionStart, selectionEnd } = inputRef.current;
    setText((current) => {
      const next = current.slice(0, selectionStart) + emoji + current.slice(selectionEnd);
      return next.length <= MAX_LENGTH ? next : current;
    });
  };

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    try {
      const { post } = await api.createPost({ text: text.trim(), image });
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
    <Card component="form" onSubmit={submit} sx={{ p: 1.5 }}>
      <Typography component="h2" sx={{ fontSize: 24 }}>
        Create Post
      </Typography>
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
            sx={{ display: 'block', width: '100%', maxHeight: 320, objectFit: 'contain', bgcolor: '#f1f3f7', borderRadius: 1 }}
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

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.25, borderTop: 1, borderColor: 'divider', pt: 1 }}>
        <input ref={fileInput} type="file" accept="image/*" hidden onChange={chooseImage} />
        <Tooltip title={image ? 'Change photo' : 'Add photo'}>
          <IconButton
            color="primary"
            aria-label={image ? 'Change photo' : 'Add photo'}
            onClick={() => fileInput.current.click()}
          >
            <ImageOutlined />
          </IconButton>
        </Tooltip>
        <EmojiButton onPick={addEmoji} />
        <Typography variant="body2" sx={{ ml: 'auto', mr: 1, color: 'text.secondary' }}>
          {remaining <= 100 && `${remaining} left`}
        </Typography>
        <Button
          type="submit"
          variant="contained"
          loading={busy}
          disabled={!text.trim() && !image}
          sx={{ px: 3 }}
        >
          Post
        </Button>
      </Box>
    </Card>
  );
}
