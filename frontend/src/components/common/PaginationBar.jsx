import Box from '@mui/material/Box';
import Pagination from '@mui/material/Pagination';
import Typography from '@mui/material/Typography';

export default function PaginationBar({ meta, onPageChange }) {
  if (!meta?.total) return null;

  const from = (meta.page - 1) * meta.limit + 1;
  const to = Math.min(meta.page * meta.limit, meta.total);

  return (
    <Box
      sx={{ mt: 3, display: 'flex', flexWrap: 'wrap', gap: 2, alignItems: 'center', justifyContent: 'space-between' }}
    >
      <Typography variant="body2" color="text.secondary" className="tabular">
        عرض {from}–{to} من {meta.total}
      </Typography>
      {meta.totalPages > 1 && (
        <Pagination
          count={meta.totalPages}
          page={meta.page}
          onChange={(_, page) => onPageChange(page)}
          shape="rounded"
          size="small"
        />
      )}
    </Box>
  );
}