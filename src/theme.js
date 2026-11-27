import { createTheme } from '@mui/material/styles';

// Dark red and gold, to sit nicely with the dark skewer photos
const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: { main: '#D32F2F', contrastText: '#FFF8E7' },
    secondary: { main: '#F2C14E', contrastText: '#2A1A00' },
    background: { default: '#140A0A', paper: '#1F1212' },
    text: { primary: '#FFF3E0', secondary: '#D7BFA6' },
    divider: 'rgba(242, 193, 78, 0.18)',
  },
  shape: { borderRadius: 12 },
  typography: {
    fontFamily:
      'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans SC", sans-serif',
    h1: { fontWeight: 700, fontSize: 'clamp(2.2rem, 6vw, 3.6rem)', lineHeight: 1.1 },
    h2: { fontWeight: 700, fontSize: 'clamp(1.8rem, 4.5vw, 2.6rem)' },
    h3: { fontWeight: 700, fontSize: 'clamp(1.4rem, 3.5vw, 2rem)' },
    h4: { fontWeight: 600, fontSize: '1.35rem' },
    button: { textTransform: 'none', fontWeight: 600 },
  },
  components: {
    MuiCard: {
      styleOverrides: {
        root: { backgroundImage: 'none', border: '1px solid rgba(242, 193, 78, 0.15)' },
      },
    },
    MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' } } },
    MuiButton: { defaultProps: { disableElevation: true } },
  },
});

export default theme;
