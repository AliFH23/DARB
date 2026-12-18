import { Link as RouterLink } from 'react-router';
import Box from '@mui/material/Box';
import Skeleton from '@mui/material/Skeleton';
import Typography from '@mui/material/Typography';

export default function SummaryStrip({ items, count = 4 }) {
  const cells = items ?? Array.from({ length: count }, () => null);

  return (
    <Box
      component="dl"
      sx={{
        m: 0,
        display: 'grid',
        gridTemplateColumns: { xs: '1fr 1fr', md: `repeat(${cells.length}, 1fr)` },
        borderBlock: 1,
        borderColor: 'divider',
      }}
    >
      {cells.map((item, index) => (
        <Box
          key={item?.label ?? index}
          component={item?.to ? RouterLink : 'div'}
          to={item?.to}
          sx={{
            display: 'block',
            textDecoration: 'none',
            color: 'inherit',
            py: 3,
            px: { xs: 2, md: 3 },
            borderLeft: { md: index < cells.length - 1 ? 1 : 0 },
            borderBottom: { xs: index < cells.length - 2 ? 1 : 0, md: 0 },
            borderColor: 'divider',
            '&:hover dd': item?.to ? { color: 'secondary.main' } : undefined,
          }}
        >
          {item ? (
            <>
              <Typography component="dd" variant="mono" sx={{ m: 0, display: 'block', fontSize: '2rem', lineHeight: 1.1 }}>
                {item.value}
              </Typography>
              <Typography component="dt" variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                {item.label}
              </Typography>
            </>
          ) : (
            <>
              <Skeleton width={56} height={44} />
              <Skeleton width="70%" />
            </>
          )}
        </Box>
      ))}
    </Box>
  );
}