import { createTheme } from '@mui/material';

// Palette follows TaskPlanet: strong blue, white cards, orange and yellow accents.
export const skyGradient = 'linear-gradient(100deg, #2b4fd0 0%, #1a86ea 100%)';

export const theme = createTheme({
  palette: {
    primary: { main: '#2457d6', dark: '#1b43a8', contrastText: '#fff' },
    secondary: { main: '#e5431a' },
    warning: { main: '#ffcf3f' },
    background: { default: '#eaf1fb', paper: '#fff' },
    text: { primary: '#14213d', secondary: '#56637e' },
    divider: '#dbe4f2',
  },
  shape: { borderRadius: 12 },
  typography: {
    fontFamily: '"Red Hat Display Variable", system-ui, sans-serif',
    h1: { fontSize: '1.375rem', fontWeight: 800 },
    h2: { fontSize: '1.0625rem', fontWeight: 800 },
    button: { textTransform: 'none', fontWeight: 700 },
  },
  components: {
    // Browsers give buttons their own font unless told otherwise.
    MuiButtonBase: { styleOverrides: { root: { fontFamily: 'inherit' } } },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: { root: { borderRadius: 999 } },
    },
    MuiCard: {
      defaultProps: { elevation: 0 },
      styleOverrides: { root: { borderRadius: 16, border: '1px solid #dbe4f2' } },
    },
  },
});
