import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { cityLabel } from '../../constants/cities';

export default function RouteLabel({ from, to, variant = 'h6' }) {
  return (
    <Typography variant={variant} component="span" sx={{ display: 'block', fontWeight: 600 }}>
      {cityLabel(from)}
      <Box component="span" sx={{ color: 'secondary.main', mx: 1 }}>
        ←
      </Box>
      {cityLabel(to)}
    </Typography>
  );
}