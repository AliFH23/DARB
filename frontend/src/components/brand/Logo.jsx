import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { brand, fonts } from '../../theme/tokens';

export function LogoMark({ size = 32 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <rect width="32" height="32" rx="7" fill={brand.teal} />
      <path
        d="M9.5 7.5h6.25a8.5 8.5 0 0 1 0 17H9.5z"
        fill="none"
        stroke={brand.paper}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d="M13 12h2.75a4 4 0 0 1 0 8H13"
        fill="none"
        stroke={brand.copper}
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeDasharray="2.2 2.4"
      />
    </svg>
  );
}

export default function Logo({ size = 32, showWordmark = true, inverted = false }) {
  return (
    <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 1.25 }}>
      <LogoMark size={size} />
      {showWordmark && (
        <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1 }}>
          <Typography
            component="span"
            sx={{
              fontFamily: fonts.heading,
              fontWeight: 700,
              fontSize: '1.35rem',
              lineHeight: 1,
              color: inverted ? brand.paper : 'text.primary',
            }}
          >
            دَرْب
          </Typography>
          <Typography
            component="span"
            lang="en"
            sx={{
              fontFamily: fonts.mono,
              fontSize: '0.7rem',
              letterSpacing: '0.18em',
              color: inverted ? 'rgba(250, 249, 246, 0.7)' : 'text.secondary',
            }}
          >
            DARB
          </Typography>
        </Box>
      )}
    </Box>
  );
}