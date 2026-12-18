import { useCallback } from 'react';
import { useNavigate } from 'react-router';
import Box from '@mui/material/Box';
import Skeleton from '@mui/material/Skeleton';
import Typography from '@mui/material/Typography';
import PageHeader from '../../components/common/PageHeader';
import SummaryStrip from '../../components/common/SummaryStrip';
import ErrorState from '../../components/common/ErrorState';
import RouteLabel from '../../components/common/RouteLabel';
import StatusChip from '../../components/common/StatusChip';
import useFetch from '../../hooks/useFetch';
import { getAdminStats } from '../../api/admin.api';
import { SHIPMENT_STATUS } from '../../constants/statuses';
import { formatDateTime, formatJod } from '../../utils/format';

const STATUS_COLORS = {
  pending: 'warning.main',
  accepted: 'info.main',
  in_transit: 'primary.main',
  delivered: 'success.main',
  cancelled: 'text.disabled',
};

function StatusBar({ counts }) {
  const total = Object.values(counts).reduce((sum, value) => sum + value, 0);

  return (
    <Box>
      <Box sx={{ display: 'flex', height: 10, borderRadius: 1, overflow: 'hidden', bgcolor: 'action.hover' }}>
        {total > 0 &&
          Object.entries(counts).map(
            ([status, value]) =>
              value > 0 && (
                <Box key={status} sx={{ width: `${(value / total) * 100}%`, bgcolor: STATUS_COLORS[status] }} />
              ),
          )}
      </Box>
      <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0, mt: 2, display: 'grid', gap: 1 }}>
        {Object.entries(counts).map(([status, value]) => (
          <Box component="li" key={status} sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Box sx={{ width: 10, height: 10, borderRadius: '2px', bgcolor: STATUS_COLORS[status] }} />
            <Typography variant="body2" sx={{ flex: 1 }}>
              {SHIPMENT_STATUS[status].label}
            </Typography>
            <Typography variant="mono">{value}</Typography>
          </Box>
        ))}
      </Box>
    </Box>
  );
}

function TopRoutes({ routes }) {
  if (!routes.length) {
    return (
      <Typography variant="body2" color="text.secondary">
        لا توجد شحنات بعد.
      </Typography>
    );
  }

  const max = routes[0].shipments;

  return (
    <Box component="ol" sx={{ listStyle: 'none', p: 0, m: 0, display: 'grid', gap: 2 }}>
      {routes.map((route) => (
        <Box component="li" key={`${route.origin_city}-${route.destination_city}`}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.75 }}>
            <RouteLabel from={route.origin_city} to={route.destination_city} variant="body2" />
            <Typography variant="mono">{route.shipments}</Typography>
          </Box>
          <Box sx={{ height: 4, borderRadius: 1, bgcolor: 'action.hover' }}>
            <Box sx={{ height: '100%', width: `${(route.shipments / max) * 100}%`, bgcolor: 'primary.main', borderRadius: 1 }} />
          </Box>
        </Box>
      ))}
    </Box>
  );
}

export default function AdminOverviewPage() {
  const navigate = useNavigate();
  const fetcher = useCallback(({ signal }) => getAdminStats({ signal }), []);
  const { data, loading, error, refetch } = useFetch(fetcher);

  const totals = data?.totals;
  const summary = totals && [
    { label: 'المستخدمون', value: totals.total_users, to: '/admin/users' },
    { label: 'حسابات موثّقة', value: totals.verified_users, to: '/admin/users' },
    { label: 'حسابات موقوفة', value: totals.suspended_users, to: '/admin/users' },
    { label: 'الشاحنات المسجّلة', value: totals.total_trucks },
    { label: 'الشحنات', value: totals.total_shipments, to: '/admin/shipments' },
    { label: 'العروض', value: totals.total_bids, to: '/admin/bids' },
  ];

  return (
    <>
      <title>لوحة الإدارة — دَرْب</title>
      <PageHeader eyebrow="لوحة الإدارة" title="نظرة عامة على المنصة" />

      {error ? (
        <ErrorState message={error} onRetry={refetch} />
      ) : (
        <>
          <Box sx={{ mb: 5 }}>
            <Typography variant="overline" color="text.secondary">
              قيمة الشحنات المسلّمة
            </Typography>
            {loading && !data ? (
              <Skeleton width={240} height={72} />
            ) : (
              <Typography variant="mono" sx={{ display: 'block', fontSize: { xs: '2.5rem', md: '3.5rem' }, lineHeight: 1.1 }}>
                {formatJod(totals.delivered_value)}
              </Typography>
            )}
          </Box>

          <SummaryStrip items={summary} count={6} />

          <Box sx={{ mt: 6, display: 'grid', gap: 6, gridTemplateColumns: { xs: '1fr', lg: '1fr 1fr 1.3fr' } }}>
            <Box>
              <Typography variant="h5" component="h2" sx={{ mb: 2.5 }}>
                الشحنات حسب الحالة
              </Typography>
              {data ? <StatusBar counts={data.shipmentsByStatus} /> : <Skeleton variant="rectangular" height={160} />}
            </Box>

            <Box>
              <Typography variant="h5" component="h2" sx={{ mb: 2.5 }}>
                أكثر الخطوط نشاطاً
              </Typography>
              {data ? <TopRoutes routes={data.topRoutes} /> : <Skeleton variant="rectangular" height={160} />}
            </Box>

            <Box>
              <Typography variant="h5" component="h2" sx={{ mb: 1 }}>
                أحدث الشحنات
              </Typography>
              {data ? (
                <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0 }}>
                  {data.recentShipments.map((shipment) => (
                    <Box
                      component="li"
                      key={shipment.id}
                      onClick={() => navigate(`/admin/shipments?search=${encodeURIComponent(shipment.title)}`)}
                      sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: 2,
                        py: 1.75,
                        borderBottom: 1,
                        borderColor: 'divider',
                        cursor: 'pointer',
                      }}
                    >
                      <Box sx={{ minWidth: 0 }}>
                        <RouteLabel from={shipment.origin_city} to={shipment.destination_city} variant="body2" />
                        <Typography variant="caption" color="text.secondary" noWrap sx={{ display: 'block' }}>
                          {shipment.title} · {shipment.shipper_name} · {formatDateTime(shipment.created_at)}
                        </Typography>
                      </Box>
                      <StatusChip status={shipment.status} />
                    </Box>
                  ))}
                </Box>
              ) : (
                <Skeleton variant="rectangular" height={220} />
              )}
            </Box>
          </Box>
        </>
      )}
    </>
  );
}