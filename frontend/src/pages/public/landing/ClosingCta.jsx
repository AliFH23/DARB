import { Link as RouterLink } from 'react-router';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { brand } from '../../../theme/tokens';

export default function ClosingCta() {
  return (
    <Box component="section" sx={{ bgcolor: brand.teal, color: brand.paper }}>
      <Container
        maxWidth="lg"
        sx={{
          py: { xs: 8, md: 10 },
          display: 'grid',
          gap: 4,
          gridTemplateColumns: { xs: '1fr', md: '1.3fr 0.7fr' },
          alignItems: 'end',
        }}
      >
        <Box>
          <Typography variant="h2">على خط العقبة–عمّان هذا الأسبوع؟</Typography>
          <Typography sx={{ mt: 2, opacity: 0.8, maxWidth: 560 }}>
            سجّل شاحنتك، اختر الخطوط التي تعمل عليها، وقدّم عروضك على حمولات متجهة إلى طريقك أصلاً.
          </Typography>
        </Box>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ justifyContent: { md: 'flex-end' } }}>
          <Button component={RouterLink} to="/register" variant="contained" color="secondary" size="large">
            أنشئ حساباً
          </Button>
          <Button
            component={RouterLink}
            to="/contact"
            variant="outlined"
            size="large"
            sx={{ color: brand.paper, borderColor: 'rgba(250, 249, 246, 0.4)' }}
          >
            تحدّث معنا
          </Button>
        </Stack>
      </Container>
    </Box>
  );
}