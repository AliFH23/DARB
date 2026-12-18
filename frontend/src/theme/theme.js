import { createTheme } from '@mui/material/styles';
import { brand, fonts, surfaces } from './tokens';

const overlayShadow = '0 16px 40px -16px rgba(10, 20, 20, 0.28)';

export const createAppTheme = (mode) => {
  const surface = surfaces[mode];
  const isDark = mode === 'dark';

  const shadows = Array(25).fill('none');
  shadows[8] = overlayShadow;
  shadows[16] = overlayShadow;
  shadows[24] = overlayShadow;

  return createTheme({
    direction: 'rtl',

    palette: {
      mode,
      primary: isDark
        ? { main: '#7DB3AE', dark: '#5E9590', light: '#A6CDC9', contrastText: '#0B1414' }
        : { main: brand.teal, dark: brand.tealDeep, light: '#2D6566', contrastText: brand.paper },
      secondary: {
        main: isDark ? '#D9864F' : brand.copper,
        dark: brand.copperDeep,
        contrastText: '#FFFFFF',
      },
      success: { main: isDark ? '#6FBF8E' : '#2E7D4F' },
      warning: { main: isDark ? '#E0B055' : '#A86A12' },
      error: { main: isDark ? '#E57E6E' : '#B3261E' },
      info: { main: isDark ? '#7FA9C9' : '#2F5D7C' },
      background: { default: surface.base, paper: surface.subtle },
      text: { primary: surface.ink, secondary: surface.inkMuted, disabled: surface.inkFaint },
      divider: surface.line,
      surface,
      brand,
    },

    shape: { borderRadius: 6 },
    shadows,

    typography: {
      fontFamily: fonts.body,
      h1: {
        fontFamily: fonts.heading,
        fontWeight: 700,
        fontSize: 'clamp(2.25rem, 3.6vw + 1rem, 4rem)',
        lineHeight: 1.2,
        letterSpacing: 0,
      },
      h2: {
        fontFamily: fonts.heading,
        fontWeight: 700,
        fontSize: 'clamp(1.75rem, 2vw + 1rem, 2.75rem)',
        lineHeight: 1.3,
        letterSpacing: 0,
      },
      h3: {
        fontFamily: fonts.heading,
        fontWeight: 600,
        fontSize: 'clamp(1.375rem, 1vw + 1rem, 1.875rem)',
        lineHeight: 1.35,
        letterSpacing: 0,
      },
      h4: { fontFamily: fonts.heading, fontWeight: 600, fontSize: '1.3rem', lineHeight: 1.4 },
      h5: { fontFamily: fonts.heading, fontWeight: 600, fontSize: '1.125rem', lineHeight: 1.45 },
      h6: { fontFamily: fonts.heading, fontWeight: 600, fontSize: '1rem', lineHeight: 1.5 },
      subtitle1: { fontSize: '1.125rem', lineHeight: 1.8 },
      body1: { fontSize: '1rem', lineHeight: 1.8 },
      body2: { fontSize: '0.9rem', lineHeight: 1.7 },
      caption: { fontSize: '0.8rem', lineHeight: 1.6 },
      overline: {
        fontFamily: fonts.body,
        fontWeight: 600,
        fontSize: '0.85rem',
        letterSpacing: 0,
        lineHeight: 1.5,
        textTransform: 'none',
      },
      button: { textTransform: 'none', fontWeight: 600, letterSpacing: 0 },
      mono: { fontFamily: fonts.mono, fontSize: '0.875rem', fontVariantNumeric: 'tabular-nums' },
    },

    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: { WebkitFontSmoothing: 'antialiased', MozOsxFontSmoothing: 'grayscale' },
          '::selection': { backgroundColor: brand.copper, color: '#FFFFFF' },
          '.tabular': { fontVariantNumeric: 'tabular-nums' },
        },
      },
      MuiTypography: {
        defaultProps: { variantMapping: { mono: 'span' } },
      },
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: {
          root: { borderRadius: 6, minHeight: 40, paddingInline: 18 },
          sizeLarge: { minHeight: 48, paddingInline: 24, fontSize: '1rem' },
          outlined: { borderColor: surface.lineStrong },
        },
      },
      MuiPaper: {
        defaultProps: { elevation: 0 },
        styleOverrides: { root: { backgroundImage: 'none' } },
      },
      MuiCard: { defaultProps: { variant: 'outlined' } },
      MuiAppBar: { defaultProps: { elevation: 0, color: 'inherit' } },
      MuiMenu: { styleOverrides: { paper: { border: `1px solid ${surface.line}` } } },
      MuiDialog: { styleOverrides: { paper: { border: `1px solid ${surface.line}` } } },
      MuiOutlinedInput: { styleOverrides: { notchedOutline: { borderColor: surface.lineStrong } } },
      MuiChip: { styleOverrides: { root: { borderRadius: 4, fontWeight: 500 } } },
      MuiLink: { defaultProps: { underline: 'hover' } },
      MuiTooltip: {
        styleOverrides: {
          tooltip: { backgroundColor: surface.ink, color: surface.base, fontSize: '0.8rem' },
        },
      },
      MuiTableCell: {
        styleOverrides: {
          root: { borderBottomColor: surface.line },
          head: { fontWeight: 600, fontSize: '0.85rem', color: surface.inkMuted },
        },
      },
    },
  });
};