import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

export default function EmptyState({ title, description, action }) {
  return (
    <Box
      sx={{
        border: '1px dashed',
        borderColor: 'divider',
        borderRadius: 1.5,
        py: { xs: 6, md: 8 },
        px: 3,
        textAlign: 'center',
      }}
    >
      <Typography variant="h5" component="p">
        {title}
      </Typography>
      {description && (
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1, maxWidth: 420, mx: 'auto' }}>
          {description}
        </Typography>
      )}
      {action && <Box sx={{ mt: 3 }}>{action}</Box>}
    </Box>
  );
}