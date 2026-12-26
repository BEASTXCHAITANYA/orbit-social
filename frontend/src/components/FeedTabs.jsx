import { Box, ButtonBase } from '@mui/material';

/** Pill-shaped feed filters; scrolls sideways on narrow phones. */
export default function FeedTabs({ tabs, value, onChange }) {
  return (
    <Box
      role="group"
      aria-label="Filter posts"
      sx={{ display: 'flex', gap: 1.25, overflowX: 'auto', scrollbarWidth: 'none', mx: -1.5, px: 1.5, py: 0.5 }}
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
              height: 44,
              borderRadius: 999,
              fontSize: 14,
              fontWeight: 700,
              border: 1,
              borderColor: selected ? 'primary.main' : 'divider',
              bgcolor: selected ? 'primary.main' : 'background.paper',
              color: selected ? '#fff' : 'text.secondary',
              '&.Mui-focusVisible': { outlineOffset: -4, outlineColor: selected ? '#fff' : undefined },
            }}
          >
            {tab.label}
          </ButtonBase>
        );
      })}
    </Box>
  );
}
