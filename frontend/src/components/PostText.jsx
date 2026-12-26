import { Box, Typography } from '@mui/material';

/** Post text with line breaks kept and #hashtags highlighted. */
export default function PostText({ text }) {
  // The capture group keeps the hashtags in the result, at the odd positions.
  const parts = text.split(/(#[\p{L}\p{N}_]+)/u);
  return (
    <Typography sx={{ px: 1.5, pb: 1.25, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
      {parts.map((part, index) =>
        index % 2 ? (
          <Box key={index} component="span" sx={{ color: 'primary.main' }}>
            {part}
          </Box>
        ) : (
          part
        ),
      )}
    </Typography>
  );
}
