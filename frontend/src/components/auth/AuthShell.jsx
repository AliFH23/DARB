import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { brand } from '../../theme/tokens';

const STEPS = ['انشر الحمولة', 'قارن العروض', 'سلّم برمز من أربعة أرقام'];

export default function AuthShell({ title, subtitle, children, footer }) {
  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
        minHeight: { md: 'calc(100vh - 72px)' },
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', px: 3, py: { xs: 6, md: 8 } }}>
        <Box sx={{ width: '100%', maxWidth: 420 }}>
          <Typography variant="h2" component="h1">
            {title}
          </Typography>
          {subtitle && (
            <Typography color="text.secondary" sx={{ mt: 1.5 }}>
              {subtitle}
            </Typography>
          )}
          <Box sx={{ mt: 4 }}>{children}</Box>
          {footer && <Box sx={{ mt: 4, pt: 3, borderTop: 1, borderColor: 'divider' }}>{footer}</Box>}
        </Box>
      </Box>

      <Box
        sx={{
          display: { xs: 'none', md: 'flex' },
          flexDirection: 'column',
          justifyContent: 'space-between',
          bgcolor: brand.teal,
          color: brand.paper,
          p: 8,
        }}
      >
        <Typography variant="overline" sx={{ opacity: 0.7 }}>
          شبكة الشحن الذكية
        </Typography>
        <Box>
          <Typography variant="h3" component="p" sx={{ maxWidth: 420 }}>
            الحمولة تجد الشاحنة التي تسلك طريقها أصلاً.
          </Typography>
          <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0, mt: 4, display: 'grid', gap: 1.5 }}>
            {STEPS.map((step, index) => (
              <Box
                component="li"
                key={step}
                sx={{
                  display: 'flex',
                  gap: 2,
                  alignItems: 'baseline',
                  pb: 1.5,
                  borderBottom: '1px solid rgba(250, 249, 246, 0.15)',
                }}
              >
                <Typography variant="mono" sx={{ color: brand.copper }}>
                  {String(index + 1).padStart(2, '0')}
                </Typography>
                <Typography>{step}</Typography>
              </Box>
            ))}
          </Box>
        </Box>
        <Typography variant="caption" sx={{ opacity: 0.6 }}>
          العقبة · عمّان · الزرقاء · إربد
        </Typography>
      </Box>
    </Box>
  );
}