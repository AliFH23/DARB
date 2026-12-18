import Box from '@mui/material/Box';
import Skeleton from '@mui/material/Skeleton';

export default function ListSkeleton({ rows = 4 }) {
  return Array.from({ length: rows }, (_, index) => (
    <Box key={index} sx={{ py: 2.5, borderBottom: 1, borderColor: 'divider' }}>
      <Skeleton width="40%" height={28} />
      <Skeleton width="70%" />
    </Box>
  ));
}