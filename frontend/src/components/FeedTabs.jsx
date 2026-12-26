import { Box, ButtonBase } from '@mui/material';

/** Pill-shaped feed filters; scrolls sideways on narrow phones. */
export default function FeedTabs({ tabs, value, onChange }) {
  return (
    <Box
      role="group"
      aria-label="Filter posts"
      sx={{ display: 'flex', gap: 1, overflowX: 'auto', scrollbarWidth: 'none', mx: -2, px: 2, py: 0.5 }}
    >
      {tabs.map((tab) => {
        const selected = tab.value === value;
        return (
          <ButtonBase
            key={tab.value}
            aria-pressed={selected}
            onClick={() => onChange(tab.value)}
            sx={{
              flexShrink: 0,
              px: 2,
              height: 40,
              borderRadius: 999,
              fontSize: 14,
              fontWeight: 700,
              border: 1,
              borderColor: selected ? 'primary.main' : 'divider',
              bgcolor: selected ? 'primary.main' : 'background.paper',
              color: selected ? '#fff' : 'text.secondary',
              '&.Mui-focusVisible': { outline: '3px solid #ffcf3f' },
            }}
          >
            {tab.label}
          </ButtonBase>
        );
      })}
    </Box>
  );
}
