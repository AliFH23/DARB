import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';

const STOPS = [
  { city: 'إربد', distance: '85 كم' },
  { city: 'الزرقاء', distance: '25 كم' },
  { city: 'عمّان', distance: 'المركز' },
  { city: 'العقبة', distance: '330 كم' },
];

function FlowLine({ label, arrow, arrowAtStart, dashed, color }) {
  const line = <Box sx={{ flex: 1, borderTop: `2px ${dashed ? 'dashed' : 'solid'}`, borderColor: color }} />;
  const arrowMark = (
    <Typography variant="mono" sx={{ color }}>
      {arrow}
    </Typography>
  );

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
      {arrowAtStart && arrowMark}
      {line}
      <Typography variant="caption" color="text.secondary" sx={{ whiteSpace: 'nowrap' }}>
        {label}
      </Typography>
      {line}
      {!arrowAtStart && arrowMark}
    </Box>
  );
}

export default function CorridorSection() {
  return (
    <Box component="section" sx={{ bgcolor: 'background.paper', borderBlock: 1, borderColor: 'divider' }}>
      <Container maxWidth="lg" sx={{ py: { xs: 8, md: 12 } }}>
        <Box
          sx={{
            display: 'grid',
            gap: { xs: 6, md: 10 },
            gridTemplateColumns: { xs: '1fr', md: '0.85fr 1.15fr' },
            alignItems: 'center',
          }}
        >
          <Box>
            <Typography variant="overline" color="text.secondary">
              الطريق
            </Typography>
            <Typography variant="h2" sx={{ mt: 2 }}>
              البضائع تصعد شمالاً من الميناء، والشاحنات تعود بمساحة فارغة.
            </Typography>
            <Typography color="text.secondary" sx={{ mt: 3 }}>
              العقبة هي الميناء البحري الوحيد في الأردن، لذلك تسلك معظم البضائع المستوردة الطريق
              الصحراوي شمالاً. أما طريق العودة جنوباً فهو حيث تضيع السعة، مع أن الناقل يدفع ثمن
              الوقود في الحالتين. دَرْب يضع رحلات العودة هذه على لوحة يستطيع أصحاب البضائع حجزها.
            </Typography>
          </Box>

          <Box sx={{ display: 'grid', gap: 3 }}>
            <FlowLine label="شمالاً · مقطورات ممتلئة" arrow="→" arrowAtStart color="primary.main" />
            <FlowLine label="جنوباً · مساحة متاحة" arrow="←" dashed color="secondary.main" />

            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr 1fr', sm: 'repeat(4, 1fr)' },
                borderTop: 1,
                borderColor: 'divider',
                mt: 1,
              }}
            >
              {STOPS.map((stop) => (
                <Box key={stop.city} sx={{ pt: 2.5, pr: 2, pb: { xs: 2, sm: 0 } }}>
                  <Box
                    sx={{
                      width: 10,
                      height: 10,
                      borderRadius: '50%',
                      border: 2,
                      borderColor: stop.city === 'عمّان' ? 'secondary.main' : 'primary.main',
                      bgcolor: 'background.paper',
                      mt: '-26px',
                      mb: 2,
                    }}
                  />
                  <Typography variant="h5" component="p">
                    {stop.city}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {stop.distance}
                  </Typography>
                </Box>
              ))}
            </Box>
            <Typography variant="caption" color="text.secondary">
              المسافة التقريبية بالطريق من عمّان.
            </Typography>
          </Box>
        </Box>
      </Container>
    </Box>
  );
}