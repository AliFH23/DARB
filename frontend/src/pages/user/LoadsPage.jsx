import { useCallback, useState } from 'react';
import { Link as RouterLink, useNavigate, useSearchParams } from 'react-router';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Link from '@mui/material/Link';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import Typography from '@mui/material/Typography';
import PageHeader from '../../components/common/PageHeader';
import SearchFilterBar from '../../components/common/SearchFilterBar';
import PaginationBar from '../../components/common/PaginationBar';
import ListSkeleton from '../../components/common/ListSkeleton';
import EmptyState from '../../components/common/EmptyState';
import ErrorState from '../../components/common/ErrorState';
import RouteLabel from '../../components/common/RouteLabel';
import BidDialog from '../../components/shipments/BidDialog';
import ShipmentForm from '../../components/shipments/ShipmentForm';
import useFetch from '../../hooks/useFetch';
import useListParams from '../../hooks/useListParams';
import useCategories from '../../hooks/useCategories';
import useNotify from '../../hooks/useNotify';
import { createShipment, listOpenShipments } from '../../api/shipments.api';
import { CITIES } from '../../constants/cities';
import { categoryLabel } from '../../constants/categories';
import { formatBids, formatDate, formatJod, formatKg } from '../../utils/format';

function LoadRow({ shipment, onBid }) {
  return (
    <Box
      sx={{
        display: 'grid',
        gap: { xs: 1.5, md: 3 },
        gridTemplateColumns: { xs: '1fr', md: '1.5fr 1fr 1fr auto' },
        alignItems: 'center',
        py: 2.5,
        borderBottom: 1,
        borderColor: 'divider',
      }}
    >
      <Box>
        <RouteLabel from={shipment.origin_city} to={shipment.destination_city} />
        <Link component={RouterLink} to={`/app/shipments/${shipment.id}`} variant="body2" color="text.secondary">
          {shipment.title}
        </Link>
        <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
          {shipment.category_name ? categoryLabel(shipment.category_name) : 'أي نوع شاحنة'}
        </Typography>
      </Box>
      <Box>
        <Typography variant="mono" component="p">
          {formatKg(shipment.cargo_weight_kg)}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          تحميل {formatDate(shipment.pickup_date)}
        </Typography>
      </Box>
      <Box>
        <Typography variant={shipment.budget ? 'mono' : 'body2'} component="p">
          {shipment.budget ? formatJod(shipment.budget) : 'بدون ميزانية'}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {formatBids(shipment.bids_count)}
        </Typography>
      </Box>
      <Box>
        {shipment.my_bid_id ? (
          <Chip label="قدّمت عرضاً" size="small" color="success" variant="outlined" />
        ) : (
          <Button variant="outlined" onClick={() => onBid(shipment)}>
            قدّم عرضاً
          </Button>
        )}
      </Box>
    </Box>
  );
}

function BrowseLoads() {
  const { params, searchInput, filters, onSearchChange, onFilterChange, setPage } = useListParams({
    origin: '',
    destination: '',
    categoryId: '',
  });
  const { options: categoryOptions } = useCategories();
  const [bidTarget, setBidTarget] = useState(null);

  const fetcher = useCallback(({ signal }) => listOpenShipments(params, { signal }), [params]);
  const { data, meta, loading, error, refetch } = useFetch(fetcher);

  const handleBidSubmitted = () => {
    setBidTarget(null);
    refetch();
  };

  return (
    <>
      <SearchFilterBar
        searchValue={searchInput}
        onSearchChange={onSearchChange}
        searchPlaceholder="ابحث بنوع البضاعة"
        onFilterChange={onFilterChange}
        filters={[
          { name: 'origin', label: 'من', value: filters.origin, options: CITIES },
          { name: 'destination', label: 'إلى', value: filters.destination, options: CITIES },
          { name: 'categoryId', label: 'نوع الشاحنة', value: filters.categoryId, options: categoryOptions },
        ]}
      />

      {error ? (
        <ErrorState message={error} onRetry={refetch} />
      ) : loading && !data ? (
        <ListSkeleton />
      ) : !data?.length ? (
        <EmptyState
          title="لا توجد حمولات مفتوحة بهذه المواصفات"
          description="جرّب توسيع البحث أو إزالة بعض الفلاتر."
        />
      ) : (
        <Box sx={{ borderTop: 1, borderColor: 'divider', opacity: loading ? 0.6 : 1 }}>
          {data.map((shipment) => (
            <LoadRow key={shipment.id} shipment={shipment} onBid={setBidTarget} />
          ))}
        </Box>
      )}

      <PaginationBar meta={meta} onPageChange={setPage} />

      {bidTarget && (
        <BidDialog shipment={bidTarget} onClose={() => setBidTarget(null)} onSubmitted={handleBidSubmitted} />
      )}
    </>
  );
}

function PostLoad() {
  const navigate = useNavigate();
  const notify = useNotify();

  const handleSubmit = async (payload, image) => {
    const shipment = await createShipment(payload, image);
    notify('تم نشر الحمولة. ستصلك العروض هنا.');
    navigate(`/app/shipments/${shipment.id}`);
  };

  return <ShipmentForm onSubmit={handleSubmit} />;
}

export default function LoadsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const tab = searchParams.get('tab') === 'post' ? 'post' : 'browse';

  return (
    <>
      <title>الحمولات — دَرْب</title>
      <PageHeader
        eyebrow="الحمولات"
        title={tab === 'post' ? 'انشر حمولة جديدة' : 'حمولات مفتوحة على الخطوط'}
        description={
          tab === 'post'
            ? 'املأ التفاصيل، وتصلك عروض الناقلين على نفس الطريق.'
            : 'حمولات تنتظر ناقلاً. قدّم عرضك بالشاحنة التي سترسلها.'
        }
      />
      <Tabs
        value={tab}
        onChange={(_, value) => setSearchParams(value === 'post' ? { tab: 'post' } : {})}
        sx={{ mb: 3, borderBottom: 1, borderColor: 'divider' }}
        textColor="inherit"
        indicatorColor="secondary"
      >
        <Tab value="browse" label="تصفّح الحمولات" />
        <Tab value="post" label="انشر حمولة" />
      </Tabs>
      {tab === 'post' ? <PostLoad /> : <BrowseLoads />}
    </>
  );
}