import { useNavigate } from 'react-router';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import RouteLabel from '../common/RouteLabel';
import StatusChip from '../common/StatusChip';
import ListSkeleton from '../common/ListSkeleton';
import EmptyState from '../common/EmptyState';
import ErrorState from '../common/ErrorState';
import { formatDate } from '../../utils/format';

export default function ShipmentList({ items, loading, error, onRetry, emptyTitle, emptyAction }) {
  const navigate = useNavigate();

  if (error) return <ErrorState message={error} onRetry={onRetry} />;
  if (loading && !items) return <ListSkeleton rows={3} />;
  if (!items?.length) return <EmptyState title={emptyTitle} action={emptyAction} />;

  return (
    <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0 }}>
      {items.map((shipment) => (
        <Box
          component="li"
          key={shipment.id}
          onClick={() => navigate(`/app/shipments/${shipment.id}`)}
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 2,
            py: 2,
            borderBottom: 1,
            borderColor: 'divider',
            cursor: 'pointer',
            '&:hover .route': { color: 'primary.main' },
          }}
        >
          <Box sx={{ minWidth: 0 }}>
            <Box className="route">
              <RouteLabel from={shipment.origin_city} to={shipment.destination_city} variant="body1" />
            </Box>
            <Typography variant="body2" color="text.secondary" noWrap>
              {shipment.title} · {formatDate(shipment.pickup_date)}
            </Typography>
          </Box>
          <StatusChip status={shipment.status} />
        </Box>
      ))}
    </Box>
  );
}