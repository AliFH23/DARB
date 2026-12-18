import Container from '@mui/material/Container';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

export default function StatusPage({ code, title, description, actions }) {
  return (
    <Container maxWidth="md" sx={{ py: { xs: 10, md: 16 } }}>
      <Typography
        variant="mono"
        sx={{ display: 'block', fontSize: { xs: '4rem', md: '6rem' }, lineHeight: 1, color: 'secondary.main' }}
      >
        {code}
      </Typography>
      <Typography variant="h2" component="h1" sx={{ mt: 3 }}>
        {title}
      </Typography>
      <Typography color="text.secondary" sx={{ mt: 2, maxWidth: 520 }}>
        {description}
      </Typography>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mt: 4 }}>
        {actions}
      </Stack>
    </Container>
  );
}