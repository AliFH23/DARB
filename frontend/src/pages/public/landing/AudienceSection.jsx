import { Link as RouterLink } from 'react-router';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';

const AUDIENCES = [
  {
    title: 'لأصحاب البضائع',
    cta: 'انشر أول حمولة',
    points: [
      'انشر حمولتك في أقل من دقيقتين.',
      'قارن العروض جنباً إلى جنب، مع شاحنة كل ناقل وحمولتها القصوى.',
      'رمز التسليم يبقى معك حتى تصل البضاعة.',
      'ألغِ قبل التحميل فتُغلق العروض المفتوحة تلقائياً.',
    ],
  },
  {
    title: 'للناقلين',
    cta: 'سجّل شاحنتك',
    points: [
      'صفِّ الحمولات المفتوحة حسب نقطة الانطلاق والوجهة ونوع الشاحنة.',
      'قدّم عرضك بالشاحنة التي سترسلها فعلاً.',
      'تابع عروضك والرحلات المقبولة والشحنات في الطريق من مكان واحد.',
      'احصل على توثيق فريق دَرْب ليبرز اسمك في كل عرض.',
    ],
  },
];

export default function AudienceSection() {
  return (
    <Container component="section" maxWidth="lg" sx={{ pb: { xs: 8, md: 12 } }}>
      <Box sx={{ display: 'grid', gap: { xs: 6, md: 8 }, gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' } }}>
        {AUDIENCES.map((audience) => (
          <Box key={audience.title}>
            <Typography variant="h3" component="h2">
              {audience.title}
            </Typography>
            <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0, mt: 3 }}>
              {audience.points.map((point) => (
                <Typography component="li" key={point} sx={{ py: 1.75, borderBottom: 1, borderColor: 'divider' }}>
                  {point}
                </Typography>
              ))}
            </Box>
            <Button component={RouterLink} to="/register" color="primary" sx={{ mt: 2, px: 0 }}>
              {audience.cta} ←
            </Button>
          </Box>
        ))}
      </Box>
    </Container>
  );
}