import Box from '@mui/material/Box';
import LinearProgress from '@mui/material/LinearProgress';
import Typography from '@mui/material/Typography';
import { LogoMark } from '../brand/Logo';

export default function FullPageLoader({ label = 'جارٍ التحميل…', fullScreen = false }) {
  return (
    <Box
      role="status"
      aria-live="polite"
      sx={{ minHeight: fullScreen ? '100vh' : '60vh', display: 'grid', placeItems: 'center' }}
    >
      <Box sx={{ display: 'grid', justifyItems: 'center', gap: 2, width: 180 }}>
        <LogoMark size={40} />
        <LinearProgress color="secondary" sx={{ width: '100%', height: 2, borderRadius: 1 }} />
        <Typography variant="caption" color="text.secondary">
          {label}
        </Typography>
      </Box>
    </Box>
  );
}