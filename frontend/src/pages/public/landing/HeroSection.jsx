import { Link as RouterLink } from 'react-router';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { formatKg, formatBids } from '../../../utils/format';

const LANES = [
  { from: 'العقبة', to: 'عمّان', cargo: 'كراتين سمك مجمّد', type: 'مبرّدة', weight: 3000, date: '12 كانون الثاني', bids: 4 },
  { from: 'الزرقاء', to: 'العقبة', cargo: 'أنابيب حديد', type: 'مسطّحة', weight: 15000, date: '14 كانون الثاني', bids: 2 },
  { from: 'عمّان', to: 'إربد', cargo: 'أثاث مكتبي', type: 'صندوق مغلق', weight: 2000, date: '15 كانون الثاني', bids: 0 },
  { from: 'إربد', to: 'عمّان', cargo: 'صناديق خضار', type: 'بيك أب', weight: 800, date: '16 كانون الثاني', bids: 1 },
];

function LaneBoard() {
  return (
    <Box>
      <Box sx={{ border: 1, borderColor: 'divider', borderRadius: 1.5, bgcolor: 'background.paper' }}>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            px: 3,
            py: 2,
            borderBottom: 1,
            borderColor: 'divider',
          }}
        >
          <Typography variant="overline" color="text.secondary">
            خطوط مفتوحة
          </Typography>
          <Typography variant="caption" color="text.secondary">
            مثال توضيحي
          </Typography>
        </Box>

        {LANES.map((lane) => (
          <Box
            key={`${lane.from}-${lane.to}`}
            sx={{
              display: 'grid',
              gridTemplateColumns: '1fr auto',
              gap: 2,
              px: 3,
              py: 2.25,
              borderBottom: 1,
              borderColor: 'divider',
              '&:last-of-type': { borderBottom: 0 },
            }}
          >
            <Box>
              <Typography variant="h6" component="p">
                {lane.from}
                <Box component="span" sx={{ color: 'secondary.main', mx: 1 }}>
                  ←
                </Box>
                {lane.to}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {lane.cargo} · {lane.type}
              </Typography>
            </Box>
            <Box sx={{ textAlign: 'right' }}>
              <Typography variant="mono" component="p">
                {formatKg(lane.weight)}
              </Typography>
              <Typography variant="caption" component="p" color="text.secondary">
                {lane.date} · {formatBids(lane.bids)}
              </Typography>
            </Box>
          </Box>
        ))}
      </Box>
      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1.5 }}>
        قوائم توضيحية. سجّل دخولك لترى الحمولات الحقيقية على خطوطك.
      </Typography>
    </Box>
  );
}

export default function HeroSection() {
  return (
    <Container maxWidth="lg" sx={{ pt: { xs: 7, md: 12 }, pb: { xs: 8, md: 12 } }}>
      <Box
        sx={{
          display: 'grid',
          gap: { xs: 6, md: 8 },
          gridTemplateColumns: { xs: '1fr', md: '1.15fr 0.85fr' },
          alignItems: 'end',
        }}
      >
        <Box>
          <Typography variant="overline" color="secondary.main">
            شحن بين المدن · الأردن
          </Typography>
          <Typography variant="h1" sx={{ mt: 2, maxWidth: 620 }}>
            كل رحلة إلى العقبة تستحق حمولة في طريق العودة.
          </Typography>
          <Typography variant="subtitle1" color="text.secondary" sx={{ mt: 3, maxWidth: 560 }}>
            دَرْب يربط أصحاب البضائع بالناقلين الذين يسلكون الطريق أصلاً. انشر حمولتك، قارن عروض
            السائقين على خطّك، وأغلق كل تسليم برمز من أربعة أرقام.
          </Typography>

          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mt: 4 }}>
            <Button component={RouterLink} to="/register" variant="contained" color="secondary" size="large">
              انشر حمولة
            </Button>
            <Button component={RouterLink} to="/register" variant="outlined" color="inherit" size="large">
              ابحث عن حمولة عودة
            </Button>
          </Stack>

          <Typography variant="body2" color="text.secondary" sx={{ mt: 4 }}>
            أربعة أنواع شاحنات&ensp;·&ensp;العروض بالدينار&ensp;·&ensp;إثبات التسليم برمز
          </Typography>
        </Box>

        <LaneBoard />
      </Box>
    </Container>
  );
}