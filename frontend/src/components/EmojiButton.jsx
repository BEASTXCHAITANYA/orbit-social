import SentimentSatisfiedAltRounded from '@mui/icons-material/SentimentSatisfiedAltRounded';
import { Box, ButtonBase, IconButton, Popover, Tooltip } from '@mui/material';
import { useState } from 'react';

const EMOJIS = [
  ['😀', 'Grinning'], ['😂', 'Laughing'], ['😍', 'Heart eyes'], ['😎', 'Cool'],
  ['🤔', 'Thinking'], ['😢', 'Crying'], ['😮', 'Surprised'], ['🙏', 'Thank you'],
  ['👍', 'Thumbs up'], ['👏', 'Clapping'], ['💪', 'Strong'], ['❤️', 'Heart'],
  ['🔥', 'Fire'], ['🎉', 'Party'], ['🏆', 'Trophy'], ['🚀', 'Rocket'],
];

/** Opens a small emoji grid and reports the chosen one. */
export default function EmojiButton({ onPick }) {
  const [anchor, setAnchor] = useState(null);
  return (
    <>
      <Tooltip title="Add emoji">
        <IconButton color="primary" aria-label="Add emoji" onClick={(event) => setAnchor(event.currentTarget)}>
          <SentimentSatisfiedAltRounded />
        </IconButton>
      </Tooltip>
      <Popover
        open={Boolean(anchor)}
        anchorEl={anchor}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
      >
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(4, 44px)', p: 1 }}>
          {EMOJIS.map(([emoji, name]) => (
            <ButtonBase
              key={name}
              aria-label={name}
              onClick={() => {
                onPick(emoji);
                setAnchor(null);
              }}
              sx={{ height: 44, fontSize: 24, borderRadius: 1, '&:hover': { bgcolor: 'action.hover' } }}
            >
              {emoji}
            </ButtonBase>
          ))}
        </Box>
      </Popover>
    </>
  );
}
