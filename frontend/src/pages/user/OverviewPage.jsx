import { useCallback } from 'react';
import { Link as RouterLink } from 'react-router';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Skeleton from '@mui/material/Skeleton';
import Typography from '@mui/material/Typography';
import PageHeader from '../../components/common/PageHeader';
import ShipmentList from '../../components/shipments/ShipmentList';
import useAuth from '../../hooks/useAuth';
import useFetch from '../../hooks/useFetch';
import { listAssignedShipments, listMyShipments } from '../../api/shipments.api';
import { listMyBids } from '../../api/bids.api';

export default function OverviewPage() {
  const { user } = useAuth();

  const summaryFetcher = useCallback(async ({ signal }) => {
    const config = { signal };
    const [open, transit, pendingBids, jobs] = await Promise.all([
      listMyShipments({ status: 'pending', limit: 1 }, config),
      listMyShipments({ status: 'in_transit', limit: 1 }, config),
      listMyBids({ status: 'pending', limit: 1 }, config),
      listAssignedShipments({ status: 'accepted', limit: 1 }, config),
    ]);
    const total = (response) => response.data.meta?.total ?? 0;

    return {
      data: {
        data: [
          { label: 'شحنات بانتظار العروض', value: total(open), to: '/app/shipments?tab=mine' },
          { label: 'شحنات في الطريق', value: total(transit), to: '/app/shipments?tab=mine' },
          { label: 'عروض قيد المراجعة', value: total(pendingBids), to: '/app/shipments?tab=bids' },
          { label: 'رحلات مقبولة لم تبدأ', value: total(jobs), to: '/app/shipments?tab=trips' },
        ],
      },
    };
  }, []);

  const recentFetcher = useCallback(({ signal }) => listMyShipments({ limit: 5 }, { signal }), []);
  const tripsFetcher = useCallback(({ signal }) => listAssignedShipments({ limit: 5 }, { signal }), []);

  const summary = useFetch(summaryFetcher);
  const recent = useFetch(recentFetcher);
  const trips = useFetch(tripsFetcher);

  return (
    <>
      <title>نظرة عامة — دَرْب</title>
      <PageHeader
        eyebrow="نظرة عامة"
        title={`أهلاً، ${user.full_name.split(' ')[0]}`}
        description="ملخص حمولاتك وعروضك ورحلاتك."
        actions={
          <>
            <Button component={RouterLink} to="/app/loads?tab=post" variant="contained" color="secondary">
              انشر حمولة
            </Button>
            <Button component={RouterLink} to="/app/loads" variant="outlined" color="inherit">
              تصفّح الحمولات
            </Button>
          </>
        }
      />

      <Box
        component="dl"
        sx={{
          m: 0,
          display: 'grid',
          gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(4, 1fr)' },
          borderBlock: 1,
          borderColor: 'divider',
        }}
      >
        {(summary.data ?? Array.from({ length: 4 }, () => null)).map((item, index) => (
          <Box
            key={item?.label ?? index}
            component={item ? RouterLink : 'div'}
            to={item?.to}
            sx={{
              display: 'block',
              textDecoration: 'none',
              color: 'inherit',
              py: 3,
              px: { xs: 2, md: 3 },
              borderLeft: { md: index < 3 ? 1 : 0 },
              borderBottom: { xs: index < 2 ? 1 : 0, md: 0 },
              borderColor: 'divider',
              '&:hover dd': { color: 'secondary.main' },
            }}
          >
            {item ? (
              <>
                <Typography component="dd" variant="mono" sx={{ m: 0, fontSize: '2.25rem', lineHeight: 1, display: 'block' }}>
                  {item.value}
                </Typography>
                <Typography component="dt" variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                  {item.label}
                </Typography>
              </>
            ) : (
              <>
                <Skeleton width={48} height={44} />
                <Skeleton width="70%" />
              </>
            )}
          </Box>
        ))}
      </Box>

      <Box sx={{ mt: 6, display: 'grid', gap: 6, gridTemplateColumns: { xs: '1fr', lg: '1fr 1fr' } }}>
        <Box>
          <Typography variant="h5" component="h2" sx={{ mb: 1 }}>
            آخر شحناتك
          </Typography>
          <ShipmentList
            items={recent.data}
            loading={recent.loading}
            error={recent.error}
            onRetry={recent.refetch}
            emptyTitle="لم تنشر أي حمولة بعد"
            emptyAction={
              <Button component={RouterLink} to="/app/loads?tab=post" variant="outlined" color="inherit">
                انشر أول حمولة
              </Button>
            }
          />
        </Box>
        <Box>
          <Typography variant="h5" component="h2" sx={{ mb: 1 }}>
            رحلاتك كناقل
          </Typography>
          <ShipmentList
            items={trips.data}
            loading={trips.loading}
            error={trips.error}
            onRetry={trips.refetch}
            emptyTitle="لا توجد رحلات مُسندة إليك"
            emptyAction={
              <Button component={RouterLink} to="/app/loads" variant="outlined" color="inherit">
                ابحث عن حمولة
              </Button>
            }
          />
        </Box>
      </Box>
    </>
  );
}