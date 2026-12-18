import { Link as RouterLink } from 'react-router';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

const PRINCIPLES = [
  {
    title: 'السعر يحدّده السوق',
    body: 'الناقلون يقدّمون عروضهم بحرية، وصاحب البضاعة يختار. لا نفرض تسعيرة على أحد.',
  },
  {
    title: 'كل شاحنة تُفحص قبل العرض',
    body: 'لا يُقبل عرض بشاحنة لا تتسع للحمولة أو لا تطابق النوع المطلوب.',
  },
  {
    title: 'التسليم يُثبت برمز، لا بكلمة',
    body: 'الشحنة لا تُغلق إلا عندما يُدخل السائق رمز التسليم الذي يحمله المستلم.',
  },
  {
    title: 'الحساب الموثّق يُعرف',
    body: 'يراجع فريق دَرْب بيانات الناقلين، ويظهر التوثيق بجانب كل عرض يقدّمونه.',
  },
];

const CITIES = [
  { name: 'العقبة', role: 'الميناء البحري ونقطة انطلاق معظم البضائع المستوردة.' },
  { name: 'عمّان', role: 'مركز التوزيع والتخزين لمعظم المملكة.' },
  { name: 'الزرقاء', role: 'المناطق الصناعية والمستودعات الكبرى.' },
  { name: 'إربد', role: 'بوابة الشمال وأسواقه الزراعية.' },
];

export default function AboutPage() {
  return (
    <>
      <title>من نحن — دَرْب</title>

      <Container maxWidth="lg" sx={{ pt: { xs: 7, md: 12 }, pb: { xs: 8, md: 10 } }}>
        <Typography variant="overline" color="secondary.main">
          عن دَرْب
        </Typography>
        <Typography variant="h1" sx={{ mt: 2, maxWidth: 820 }}>
          نظّمنا ما كان يجري عبر الهاتف ومجموعات الواتساب.
        </Typography>
        <Typography variant="subtitle1" color="text.secondary" sx={{ mt: 3, maxWidth: 640 }}>
          معظم الشحن بين المدن في الأردن ما زال يُرتَّب بالمكالمات والمعارف. صاحب البضاعة لا يعرف من
          يسلك طريقه، والناقل يعود من العقبة بمقطورة فارغة لأنه لم يسمع بحمولة كانت تنتظره. دَرْب يضع
          الطرفين على لوحة واحدة: حمولات واضحة، عروض مكتوبة، وتسليم موثّق.
        </Typography>
      </Container>

      <Box component="section" sx={{ borderTop: 1, borderColor: 'divider' }}>
        <Container
          maxWidth="lg"
          sx={{
            py: { xs: 8, md: 10 },
            display: 'grid',
            gap: { xs: 4, md: 10 },
            gridTemplateColumns: { xs: '1fr', md: '0.7fr 1.3fr' },
          }}
        >
          <Typography variant="h2">ما نلتزم به</Typography>
          <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0 }}>
            {PRINCIPLES.map((principle) => (
              <Box component="li" key={principle.title} sx={{ py: 3, borderBottom: 1, borderColor: 'divider' }}>
                <Typography variant="h4" component="h3">
                  {principle.title}
                </Typography>
                <Typography color="text.secondary" sx={{ mt: 1 }}>
                  {principle.body}
                </Typography>
              </Box>
            ))}
          </Box>
        </Container>
      </Box>

      <Box component="section" sx={{ bgcolor: 'background.paper', borderBlock: 1, borderColor: 'divider' }}>
        <Container maxWidth="lg" sx={{ py: { xs: 8, md: 10 } }}>
          <Typography variant="overline" color="text.secondary">
            الخطوط التي نعمل عليها
          </Typography>
          <Box
            sx={{
              mt: 4,
              display: 'grid',
              gap: 4,
              gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: 'repeat(4, 1fr)' },
            }}
          >
            {CITIES.map((city) => (
              <Box key={city.name} sx={{ borderTop: 2, borderColor: 'primary.main', pt: 2 }}>
                <Typography variant="h3" component="h3">
                  {city.name}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                  {city.role}
                </Typography>
              </Box>
            ))}
          </Box>
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ py: { xs: 8, md: 10 } }}>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
          <Button component={RouterLink} to="/register" variant="contained" color="secondary" size="large">
            ابدأ الآن
          </Button>
          <Button component={RouterLink} to="/fleet" variant="outlined" color="inherit" size="large">
            تعرّف على أنواع الشاحنات
          </Button>
        </Stack>
      </Container>
    </>
  );
}