import { Link as RouterLink } from 'react-router';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Link from '@mui/material/Link';
import Typography from '@mui/material/Typography';
import Logo from '../../components/brand/Logo';

const COLUMNS = [
  {
    title: 'المنصة',
    links: [
      { to: '/register', label: 'انشر حمولة' },
      { to: '/register', label: 'ابحث عن حمولة عودة' },
      { to: '/fleet', label: 'الأسطول والخدمات' },
    ],
  },
  {
    title: 'الشركة',
    links: [
      { to: '/about', label: 'عن دَرْب' },
      { to: '/contact', label: 'تواصل معنا' },
      { to: '/login', label: 'تسجيل الدخول' },
    ],
  },
];

const CORRIDORS = ['العقبة ⇄ عمّان', 'عمّان ⇄ إربد', 'الزرقاء ⇄ العقبة'];

export default function PublicFooter() {
  return (
    <Box component="footer" sx={{ borderTop: 1, borderColor: 'divider', mt: 'auto' }}>
      <Container maxWidth="lg" sx={{ py: { xs: 6, md: 8 } }}>
        <Box
          sx={{
            display: 'grid',
            gap: { xs: 5, md: 6 },
            gridTemplateColumns: { xs: '1fr 1fr', md: '2fr 1fr 1fr 1fr' },
          }}
        >
          <Box sx={{ gridColumn: { xs: '1 / -1', md: 'auto' }, maxWidth: 380 }}>
            <Logo />
            <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
              شبكة شحن بين المدن في الأردن. صاحب البضاعة ينشر حمولته، والناقلون على نفس الطريق
              يقدّمون عروضهم، وكل تسليم يُغلق برمز تأكيد.
            </Typography>
          </Box>

          {COLUMNS.map((column) => (
            <Box key={column.title}>
              <Typography variant="overline" color="text.secondary">
                {column.title}
              </Typography>
              <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0, mt: 1.5, display: 'grid', gap: 1.25 }}>
                {column.links.map((link) => (
                  <li key={link.label}>
                    <Link component={RouterLink} to={link.to} color="text.primary" variant="body2">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </Box>
            </Box>
          ))}

          <Box>
            <Typography variant="overline" color="text.secondary">
              الخطوط
            </Typography>
            <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0, mt: 1.5, display: 'grid', gap: 1.25 }}>
              {CORRIDORS.map((corridor) => (
                <Typography key={corridor} component="li" variant="body2">
                  {corridor}
                </Typography>
              ))}
            </Box>
          </Box>
        </Box>

        <Box
          sx={{
            mt: { xs: 6, md: 8 },
            pt: 3,
            borderTop: 1,
            borderColor: 'divider',
            display: 'flex',
            flexWrap: 'wrap',
            gap: 2,
            justifyContent: 'space-between',
          }}
        >
          <Typography variant="caption" color="text.secondary">
            © {new Date().getFullYear()} دَرْب — شبكة الشحن الذكية
          </Typography>
          <Typography variant="caption" color="text.secondary">
            العقبة · عمّان · الزرقاء · إربد
          </Typography>
        </Box>
      </Container>
    </Box>
  );
}