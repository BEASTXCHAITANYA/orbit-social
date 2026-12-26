import { createTheme } from '@mui/material';

// Follows TaskPlanet's Social page: bright blue, Lato, white cards with soft shadows.
export const skyGradient = 'linear-gradient(100deg, #1f3f9e 0%, #0b6fee 100%)';

export const theme = createTheme({
  palette: {
    primary: { main: '#0b6fee', dark: '#0957bd', contrastText: '#fff' },
    secondary: { main: '#cf3a12' },
    warning: { main: '#ffcf3f' },
    background: { default: '#fff', paper: '#fff' },
    text: { primary: '#16181d', secondary: '#5f6673' },
    divider: '#e6e8ec',
  },
  shape: { borderRadius: 12 },
  typography: {
    fontFamily: 'Lato, system-ui, sans-serif',
    h1: { fontSize: '1.375rem', fontWeight: 800 },
    h2: { fontSize: '1.0625rem', fontWeight: 800 },
    button: { textTransform: 'none', fontWeight: 700 },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        // Respect people who turn animations off in their system settings.
        '@media (prefers-reduced-motion: reduce)': {
          '*, *::before, *::after': {
            animationDuration: '0.01ms !important',
            animationIterationCount: '1 !important',
            transitionDuration: '0.01ms !important',
          },
        },
      },
    },
    MuiButtonBase: {
      styleOverrides: {
        root: {
          // Browsers give buttons their own font unless told otherwise.
          fontFamily: 'inherit',
          // Clear outline for keyboard users; mouse and touch never trigger it.
          '&.Mui-focusVisible': { outline: '3px solid #0957bd', outlineOffset: 2 },
        },
      },
    },
    // 44px is the smallest comfortable tap target.
    MuiIconButton: { styleOverrides: { root: { minWidth: 44, minHeight: 44 } } },
    MuiInputBase: {
      styleOverrides: { input: { '&::placeholder': { color: '#5f6673', opacity: 1 } } },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: { root: { borderRadius: 999, minHeight: 44 } },
    },
    MuiCard: {
      defaultProps: { elevation: 0 },
      styleOverrides: { root: { borderRadius: 14, boxShadow: '0 1px 10px rgba(22, 24, 29, 0.13)' } },
    },
  },
});
