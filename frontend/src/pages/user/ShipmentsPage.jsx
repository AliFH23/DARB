import { useCallback, useState } from 'react';
import { Link as RouterLink, useNavigate, useSearchParams } from 'react-router';
import Button from '@mui/material/Button';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import Typography from '@mui/material/Typography';
import PageHeader from '../../components/common/PageHeader';
import SearchFilterBar from '../../components/common/SearchFilterBar';
import PaginationBar from '../../components/common/PaginationBar';
import DataTable from '../../components/common/DataTable';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import RouteLabel from '../../components/common/RouteLabel';
import StatusChip from '../../components/common/StatusChip';
import useFetch from '../../hooks/useFetch';
import useListParams from '../../hooks/useListParams';
import useNotify from '../../hooks/useNotify';
import { listAssignedShipments, listMyShipments } from '../../api/shipments.api';
import { listMyBids, withdrawBid } from '../../api/bids.api';
import { getErrorMessage } from '../../api/errors';
import { BID_STATUS, SHIPMENT_STATUS, toOptions } from '../../constants/statuses';
import { formatDate, formatJod, formatKg } from '../../utils/format';

const shipmentCell = (row) => (
  <>
    <RouteLabel from={row.origin_city} to={row.destination_city} variant="body1" />
    <Typography variant="body2" color="text.secondary">
      {row.title ?? row.shipment_title}
    </Typography>
  </>
);

const mono = (value) => (
  <Typography variant="mono" sx={{ whiteSpace: 'nowrap' }}>
    {value}
  </Typography>
);

function MyShipmentsTab() {
  const navigate = useNavigate();
  const list = useListParams({ status: '' });
  const fetcher = useCallback(({ signal }) => listMyShipments(list.params, { signal }), [list.params]);
  const { data, meta, loading, error, refetch } = useFetch(fetcher);

  const columns = [
    { key: 'shipment', header: 'الشحنة', render: shipmentCell },
    { key: 'pickup', header: 'التحميل', render: (row) => formatDate(row.pickup_date) },
    { key: 'weight', header: 'الوزن', render: (row) => mono(formatKg(row.cargo_weight_kg)) },
    { key: 'bids', header: 'العروض', render: (row) => mono(row.bids_count) },
    {
      key: 'price',
      header: 'السعر',
      render: (row) =>
        row.agreed_price ? mono(formatJod(row.agreed_price)) : row.budget ? mono(formatJod(row.budget)) : '—',
    },
    { key: 'status', header: 'الحالة', render: (row) => <StatusChip status={row.status} /> },
  ];

  return (
    <>
      <SearchFilterBar
        searchValue={list.searchInput}
        onSearchChange={list.onSearchChange}
        searchPlaceholder="ابحث في شحناتك"
        onFilterChange={list.onFilterChange}
        filters={[{ name: 'status', label: 'الحالة', value: list.filters.status, options: toOptions(SHIPMENT_STATUS) }]}
        actions={
          <Button component={RouterLink} to="/app/loads?tab=post" variant="contained" color="secondary">
            انشر حمولة
          </Button>
        }
      />
      <DataTable
        columns={columns}
        rows={data}
        loading={loading}
        error={error}
        onRetry={refetch}
        onRowClick={(row) => navigate(`/app/shipments/${row.id}`)}
        emptyTitle="لا توجد شحنات"
        emptyDescription="الشحنات التي تنشرها تظهر هنا مع عروضها وحالتها."
      />
      <PaginationBar meta={meta} onPageChange={list.setPage} />
    </>
  );
}

function MyBidsTab() {
  const navigate = useNavigate();
  const notify = useNotify();
  const list = useListParams({ status: '' });
  const fetcher = useCallback(({ signal }) => listMyBids(list.params, { signal }), [list.params]);
  const { data, meta, loading, error, refetch } = useFetch(fetcher);

  const [withdrawTarget, setWithdrawTarget] = useState(null);
  const [busy, setBusy] = useState(false);

  const handleWithdraw = async () => {
    setBusy(true);
    try {
      await withdrawBid(withdrawTarget.id);
      notify('تم سحب العرض');
      setWithdrawTarget(null);
      refetch();
    } catch (err) {
      notify(getErrorMessage(err), 'error');
    } finally {
      setBusy(false);
    }
  };

  const columns = [
    { key: 'shipment', header: 'الشحنة', render: shipmentCell },
    { key: 'amount', header: 'عرضك', render: (row) => mono(formatJod(row.amount)) },
    {
      key: 'truck',
      header: 'الشاحنة',
      render: (row) => (row.truck_plate ? <span dir="ltr">{mono(row.truck_plate)}</span> : '—'),
    },
    { key: 'status', header: 'حالة العرض', render: (row) => <StatusChip status={row.status} type="bid" /> },
    { key: 'shipmentStatus', header: 'حالة الشحنة', render: (row) => <StatusChip status={row.shipment_status} /> },
    {
      key: 'actions',
      header: '',
      align: 'left',
      render: (row) =>
        row.status === 'pending' && (
          <Button
            size="small"
            color="error"
            onClick={(event) => {
              event.stopPropagation();
              setWithdrawTarget(row);
            }}
          >
            سحب
          </Button>
        ),
    },
  ];

  return (
    <>
      <SearchFilterBar
        searchValue={list.searchInput}
        onSearchChange={list.onSearchChange}
        searchPlaceholder="ابحث باسم الشحنة"
        onFilterChange={list.onFilterChange}
        filters={[{ name: 'status', label: 'حالة العرض', value: list.filters.status, options: toOptions(BID_STATUS) }]}
      />
      <DataTable
        columns={columns}
        rows={data}
        loading={loading}
        error={error}
        onRetry={refetch}
        onRowClick={(row) => navigate(`/app/shipments/${row.shipment_id}`)}
        emptyTitle="لم تقدّم أي عرض بعد"
        emptyAction={
          <Button component={RouterLink} to="/app/loads" variant="outlined" color="inherit">
            تصفّح الحمولات
          </Button>
        }
      />
      <PaginationBar meta={meta} onPageChange={list.setPage} />
      <ConfirmDialog
        open={Boolean(withdrawTarget)}
        title="سحب العرض؟"
        description="سيُحذف عرضك على هذه الشحنة، ويمكنك تقديم عرض جديد ما دامت مفتوحة."
        confirmLabel="سحب العرض"
        danger
        loading={busy}
        onConfirm={handleWithdraw}
        onClose={() => setWithdrawTarget(null)}
      />
    </>
  );
}

function TripsTab() {
  const navigate = useNavigate();
  const list = useListParams({ status: '' });
  const fetcher = useCallback(({ signal }) => listAssignedShipments(list.params, { signal }), [list.params]);
  const { data, meta, loading, error, refetch } = useFetch(fetcher);

  const columns = [
    { key: 'shipment', header: 'الرحلة', render: shipmentCell },
    { key: 'shipper', header: 'صاحب الشحنة', render: (row) => row.shipper_name },
    { key: 'pickup', header: 'التحميل', render: (row) => formatDate(row.pickup_date) },
    { key: 'price', header: 'المبلغ المتفق', render: (row) => mono(formatJod(row.agreed_price)) },
    { key: 'status', header: 'الحالة', render: (row) => <StatusChip status={row.status} /> },
  ];

  return (
    <>
      <SearchFilterBar
        searchValue={list.searchInput}
        onSearchChange={list.onSearchChange}
        searchPlaceholder="ابحث في رحلاتك"
        onFilterChange={list.onFilterChange}
        filters={[
          {
            name: 'status',
            label: 'الحالة',
            value: list.filters.status,
            options: toOptions(SHIPMENT_STATUS).filter((option) => option.value !== 'pending'),
          },
        ]}
      />
      <DataTable
        columns={columns}
        rows={data}
        loading={loading}
        error={error}
        onRetry={refetch}
        onRowClick={(row) => navigate(`/app/shipments/${row.id}`)}
        emptyTitle="لا توجد رحلات مُسندة إليك"
        emptyDescription="عندما يقبل صاحب شحنة عرضك، تظهر الرحلة هنا."
      />
      <PaginationBar meta={meta} onPageChange={list.setPage} />
    </>
  );
}

const TABS = {
  mine: { label: 'شحناتي', component: MyShipmentsTab },
  bids: { label: 'عروضي', component: MyBidsTab },
  trips: { label: 'رحلاتي', component: TripsTab },
};

export default function ShipmentsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const tab = TABS[searchParams.get('tab')] ? searchParams.get('tab') : 'mine';
  const ActiveTab = TABS[tab].component;

  return (
    <>
      <title>شحناتي وعروضي — دَرْب</title>
      <PageHeader eyebrow="المتابعة" title="شحناتي وعروضي" description="كل ما نشرته، وكل عرض قدّمته، وكل رحلة أُسندت إليك." />
      <Tabs
        value={tab}
        onChange={(_, value) => setSearchParams({ tab: value })}
        sx={{ mb: 3, borderBottom: 1, borderColor: 'divider' }}
        textColor="inherit"
        indicatorColor="secondary"
      >
        {Object.entries(TABS).map(([value, { label }]) => (
          <Tab key={value} value={value} label={label} />
        ))}
      </Tabs>
      <ActiveTab key={tab} />
    </>
  );
}