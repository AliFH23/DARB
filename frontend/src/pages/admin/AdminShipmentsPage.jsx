import { useCallback, useState } from 'react';
import { useSearchParams } from 'react-router';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import IconButton from '@mui/material/IconButton';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import SyncAltOutlinedIcon from '@mui/icons-material/SyncAltOutlined';
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined';
import PageHeader from '../../components/common/PageHeader';
import SearchFilterBar from '../../components/common/SearchFilterBar';
import DataTable from '../../components/common/DataTable';
import PaginationBar from '../../components/common/PaginationBar';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import RouteLabel from '../../components/common/RouteLabel';
import StatusChip from '../../components/common/StatusChip';
import ShipmentForm from '../../components/shipments/ShipmentForm';
import useFetch from '../../hooks/useFetch';
import useListParams from '../../hooks/useListParams';
import useNotify from '../../hooks/useNotify';
import {
  createAdminShipment,
  deleteAdminShipment,
  listAdminShipments,
  listUsers,
  updateAdminShipment,
} from '../../api/admin.api';
import { getErrorMessage } from '../../api/errors';
import { CITIES } from '../../constants/cities';
import { NEXT_STATUSES, SHIPMENT_STATUS, toOptions } from '../../constants/statuses';
import { formatDate, formatJod } from '../../utils/format';

function StatusDialog({ shipment, onClose, onSaved }) {
  const notify = useNotify();
  const options = NEXT_STATUSES[shipment.status];
  const [status, setStatus] = useState(options[0] ?? '');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSave = async () => {
    setSubmitting(true);
    setError('');
    try {
      await updateAdminShipment(shipment.id, { status });
      notify('تم تحديث حالة الشحنة');
      onSaved();
    } catch (err) {
      setError(getErrorMessage(err));
      setSubmitting(false);
    }
  };

  return (
    <Dialog open onClose={submitting ? undefined : onClose} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ fontWeight: 600 }}>تغيير حالة الشحنة</DialogTitle>
      <DialogContent sx={{ display: 'grid', gap: 2 }}>
        <Box>
          <RouteLabel from={shipment.origin_city} to={shipment.destination_city} />
          <Typography variant="body2" color="text.secondary">
            الحالة الحالية: {SHIPMENT_STATUS[shipment.status].label}
          </Typography>
        </Box>
        {options.length ? (
          <TextField
            select
            label="الحالة الجديدة"
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            error={Boolean(error)}
            helperText={error || (status === 'cancelled' ? 'ستُرفض العروض المعلّقة تلقائياً.' : '')}
            fullWidth
          >
            {options.map((value) => (
              <MenuItem key={value} value={value}>
                {SHIPMENT_STATUS[value].label}
              </MenuItem>
            ))}
          </TextField>
        ) : (
          <Typography color="text.secondary">هذه الشحنة في حالة نهائية ولا يمكن تغييرها.</Typography>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button onClick={onClose} color="inherit" disabled={submitting}>
          تراجع
        </Button>
        <Button variant="contained" onClick={handleSave} disabled={submitting || !options.length}>
          {submitting ? 'جارٍ الحفظ…' : 'حفظ'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

function CreateShipmentDialog({ onClose, onSaved }) {
  const notify = useNotify();
  const [shipperId, setShipperId] = useState('');
  const fetcher = useCallback(
    ({ signal }) => listUsers({ role: 'user', status: 'active', limit: 50 }, { signal }),
    [],
  );
  const { data: users } = useFetch(fetcher);

  const handleSubmit = async (payload, image) => {
    await createAdminShipment({ ...payload, shipperId }, image);
    notify('تم إنشاء الشحنة');
    onSaved();
  };

  return (
    <Dialog open onClose={onClose} maxWidth="md" fullWidth scroll="body">
      <DialogTitle sx={{ fontWeight: 600 }}>إنشاء شحنة نيابةً عن مستخدم</DialogTitle>
      <DialogContent>
        <TextField
          select
          label="صاحب الشحنة"
          value={shipperId}
          onChange={(event) => setShipperId(event.target.value)}
          helperText="اختر صاحب الشحنة أولاً لتظهر بقية الحقول."
          fullWidth
          sx={{ mt: 1 }}
        >
          {(users ?? []).map((user) => (
            <MenuItem key={user.id} value={user.id}>
              {user.full_name} —{' '}
              <Box component="span" dir="ltr">
                {user.email}
              </Box>
            </MenuItem>
          ))}
        </TextField>
        {shipperId && <ShipmentForm key={shipperId} onSubmit={handleSubmit} />}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button onClick={onClose} color="inherit">
          إغلاق
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default function AdminShipmentsPage() {
  const notify = useNotify();
  const [searchParams] = useSearchParams();
  const list = useListParams({ status: '', origin: '', destination: '' });
  const [initialSearchApplied, setInitialSearchApplied] = useState(false);

  if (!initialSearchApplied && searchParams.get('search')) {
    setInitialSearchApplied(true);
    list.onSearchChange(searchParams.get('search'));
  }

  const fetcher = useCallback(({ signal }) => listAdminShipments(list.params, { signal }), [list.params]);
  const { data, meta, loading, error, refetch } = useFetch(fetcher);

  const [statusTarget, setStatusTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [creating, setCreating] = useState(false);
  const [busy, setBusy] = useState(false);

  const handleDelete = async () => {
    setBusy(true);
    try {
      await deleteAdminShipment(deleteTarget.id);
      notify('تم حذف الشحنة وعروضها');
      setDeleteTarget(null);
      refetch();
    } catch (err) {
      notify(getErrorMessage(err), 'error');
    } finally {
      setBusy(false);
    }
  };

  const columns = [
    {
      key: 'id',
      header: 'الرقم',
      render: (row) => (
        <Typography variant="mono" color="text.secondary">
          #{String(row.id).padStart(5, '0')}
        </Typography>
      ),
    },
    {
      key: 'shipment',
      header: 'الشحنة',
      render: (row) => (
        <>
          <RouteLabel from={row.origin_city} to={row.destination_city} variant="body1" />
          <Typography variant="body2" color="text.secondary">
            {row.title}
          </Typography>
        </>
      ),
    },
    {
      key: 'parties',
      header: 'الأطراف',
      render: (row) => (
        <>
          <Typography variant="body2">{row.shipper_name}</Typography>
          <Typography variant="caption" color="text.secondary">
            {row.carrier_name ? `الناقل: ${row.carrier_name}` : 'بدون ناقل'}
          </Typography>
        </>
      ),
    },
    { key: 'pickup', header: 'التحميل', render: (row) => formatDate(row.pickup_date) },
    {
      key: 'price',
      header: 'السعر',
      render: (row) => (
        <Typography variant="mono" sx={{ whiteSpace: 'nowrap' }}>
          {row.agreed_price ? formatJod(row.agreed_price) : row.budget ? formatJod(row.budget) : '—'}
        </Typography>
      ),
    },
    { key: 'bids', header: 'العروض', render: (row) => <Typography variant="mono">{row.bids_count}</Typography> },
    { key: 'status', header: 'الحالة', render: (row) => <StatusChip status={row.status} /> },
    {
      key: 'actions',
      header: '',
      align: 'left',
      render: (row) => (
        <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'flex-end' }}>
          <Tooltip title="تغيير الحالة">
            <span>
              <IconButton
                size="small"
                disabled={!NEXT_STATUSES[row.status].length}
                onClick={() => setStatusTarget(row)}
                aria-label="تغيير الحالة"
              >
                <SyncAltOutlinedIcon fontSize="small" />
              </IconButton>
            </span>
          </Tooltip>
          <Tooltip title="حذف">
            <IconButton size="small" color="error" onClick={() => setDeleteTarget(row)} aria-label="حذف الشحنة">
              <DeleteOutlineOutlinedIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>
      ),
    },
  ];

  return (
    <>
      <title>كل الشحنات — دَرْب</title>
      <PageHeader
        eyebrow="الإدارة"
        title="كل الشحنات"
        description="متابعة كل الشحنات على المنصة، وتغيير حالتها ضمن المسار المسموح."
        actions={
          <Button variant="contained" onClick={() => setCreating(true)}>
            إنشاء شحنة
          </Button>
        }
      />
      <SearchFilterBar
        searchValue={list.searchInput}
        onSearchChange={list.onSearchChange}
        searchPlaceholder="ابحث بالبضاعة أو صاحب الشحنة"
        onFilterChange={list.onFilterChange}
        filters={[
          { name: 'status', label: 'الحالة', value: list.filters.status, options: toOptions(SHIPMENT_STATUS) },
          { name: 'origin', label: 'من', value: list.filters.origin, options: CITIES },
          { name: 'destination', label: 'إلى', value: list.filters.destination, options: CITIES },
        ]}
      />
      <DataTable columns={columns} rows={data} loading={loading} error={error} onRetry={refetch} emptyTitle="لا توجد شحنات مطابقة" />
      <PaginationBar meta={meta} onPageChange={list.setPage} />

      {statusTarget && (
        <StatusDialog
          shipment={statusTarget}
          onClose={() => setStatusTarget(null)}
          onSaved={() => {
            setStatusTarget(null);
            refetch();
          }}
        />
      )}

      {creating && (
        <CreateShipmentDialog
          onClose={() => setCreating(false)}
          onSaved={() => {
            setCreating(false);
            refetch();
          }}
        />
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`حذف الشحنة #${deleteTarget ? String(deleteTarget.id).padStart(5, '0') : ''}؟`}
        description="ستُحذف الشحنة وكل العروض المرتبطة بها نهائياً. لا يمكن التراجع."
        confirmLabel="حذف نهائي"
        danger
        loading={busy}
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </>
  );
}