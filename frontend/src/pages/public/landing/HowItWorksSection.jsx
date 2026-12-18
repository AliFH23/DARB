import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';

const STEPS = [
  {
    title: 'انشر الحمولة',
    body: 'حدّد الطريق ووزن البضاعة ونوع الشاحنة وتاريخ التحميل، وأضف ميزانية إن أردت.',
  },
  {
    title: 'الناقلون يقدّمون عروضهم',
    body: 'السائقون الذين يعملون على هذا الخط يرسلون سعرهم ويحدّدون الشاحنة التي سيرسلونها، ونتحقق من أن حمولتها تكفي بضاعتك.',
  },
  {
    title: 'اقبل عرضاً واحداً',
    body: 'تُرفض بقية العروض تلقائياً، ويصلك رمز تسليم من أربعة أرقام.',
  },
  {
    title: 'سلّم بالرمز',
    body: 'أعطِ الرمز لمن سيستلم البضاعة. يُدخله السائق عند التسليم فتُغلق الشحنة.',
  },
];

export default function HowItWorksSection() {
  return (
    <Container component="section" maxWidth="lg" sx={{ py: { xs: 8, md: 12 } }}>
      <Box sx={{ maxWidth: 640 }}>
        <Typography variant="overline" color="text.secondary">
          رحلة الحمولة
        </Typography>
        <Typography variant="h2" sx={{ mt: 2 }}>
          أربع خطوات من النشر حتى إثبات التسليم.
        </Typography>
      </Box>

      <Box
        component="ol"
        sx={{
          listStyle: 'none',
          p: 0,
          m: 0,
          mt: { xs: 5, md: 8 },
          display: 'grid',
          columnGap: 8,
          gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
        }}
      >
        {STEPS.map((step, index) => (
          <Box
            component="li"
            key={step.title}
            sx={{ display: 'grid', gridTemplateColumns: '56px 1fr', py: 3.5, borderTop: 1, borderColor: 'divider' }}
          >
            <Typography variant="mono" color="secondary.main" sx={{ pt: 0.5 }}>
              {String(index + 1).padStart(2, '0')}
            </Typography>
            <Box>
              <Typography variant="h4" component="h3">
                {step.title}
              </Typography>
              <Typography color="text.secondary" sx={{ mt: 1 }}>
                {step.body}
              </Typography>
            </Box>
          </Box>
        ))}
      </Box>
    </Container>
  );
}