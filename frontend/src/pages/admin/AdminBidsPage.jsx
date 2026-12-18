import { useCallback, useState } from 'react';
import Alert from '@mui/material/Alert';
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
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined';
import PageHeader from '../../components/common/PageHeader';
import SearchFilterBar from '../../components/common/SearchFilterBar';
import DataTable from '../../components/common/DataTable';
import PaginationBar from '../../components/common/PaginationBar';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import RouteLabel from '../../components/common/RouteLabel';
import StatusChip from '../../components/common/StatusChip';
import useFetch from '../../hooks/useFetch';
import useListParams from '../../hooks/useListParams';
import useNotify from '../../hooks/useNotify';
import { deleteAdminBid, listAdminBids, updateAdminBid } from '../../api/admin.api';
import { getErrorMessage } from '../../api/errors';
import { BID_STATUS, toOptions } from '../../constants/statuses';
import { formatJod } from '../../utils/format';

function EditBidDialog({ bid, onClose, onSaved }) {
  const notify = useNotify();
  const [form, setForm] = useState({ amount: bid.amount, note: bid.note ?? '', status: bid.status });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!(Number(form.amount) > 0)) {
      setError('المبلغ يجب أن يكون أكبر من صفر');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      await updateAdminBid(bid.id, { amount: Number(form.amount), note: form.note.trim(), status: form.status });
      notify('تم تحديث العرض');
      onSaved();
    } catch (err) {
      setError(getErrorMessage(err));
      setSubmitting(false);
    }
  };

  return (
    <Dialog open onClose={submitting ? undefined : onClose} maxWidth="xs" fullWidth>
      <Box component="form" noValidate onSubmit={handleSubmit}>
        <DialogTitle sx={{ fontWeight: 600 }}>تعديل العرض</DialogTitle>
        <DialogContent sx={{ display: 'grid', gap: 2.5, pt: '8px !important' }}>
          {error && (
            <Alert severity="error" variant="outlined">
              {error}
            </Alert>
          )}
          <TextField
            label="المبلغ (دينار)"
            type="number"
            value={form.amount}
            onChange={(event) => setForm((current) => ({ ...current, amount: event.target.value }))}
            slotProps={{ htmlInput: { min: 1, step: '0.5', dir: 'ltr' } }}
            fullWidth
          />
          <TextField
            select
            label="الحالة"
            value={form.status}
            onChange={(event) => setForm((current) => ({ ...current, status: event.target.value }))}
            helperText="القبول يتم من صاحب الشحنة فقط."
            fullWidth
          >
            <MenuItem value="pending">{BID_STATUS.pending.label}</MenuItem>
            <MenuItem value="rejected">{BID_STATUS.rejected.label}</MenuItem>
          </TextField>
          <TextField
            label="الملاحظة"
            value={form.note}
            onChange={(event) => setForm((current) => ({ ...current, note: event.target.value }))}
            multiline
            minRows={2}
            fullWidth
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={onClose} color="inherit" disabled={submitting}>
            تراجع
          </Button>
          <Button type="submit" variant="contained" disabled={submitting}>
            {submitting ? 'جارٍ الحفظ…' : 'حفظ'}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
}

export default function AdminBidsPage() {
  const notify = useNotify();
  const list = useListParams({ status: '' });
  const fetcher = useCallback(({ signal }) => listAdminBids(list.params, { signal }), [list.params]);
  const { data, meta, loading, error, refetch } = useFetch(fetcher);

  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [busy, setBusy] = useState(false);

  const handleDelete = async () => {
    setBusy(true);
    try {
      await deleteAdminBid(deleteTarget.id);
      notify('تم حذف العرض');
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
      key: 'shipment',
      header: 'الشحنة',
      render: (bid) => (
        <>
          <RouteLabel from={bid.origin_city} to={bid.destination_city} variant="body1" />
          <Typography variant="body2" color="text.secondary">
            {bid.shipment_title}
          </Typography>
        </>
      ),
    },
    {
      key: 'parties',
      header: 'الناقل / صاحب الشحنة',
      render: (bid) => (
        <>
          <Typography variant="body2">{bid.carrier_name}</Typography>
          <Typography variant="caption" color="text.secondary">
            لـ {bid.shipper_name}
          </Typography>
        </>
      ),
    },
    { key: 'amount', header: 'المبلغ', render: (bid) => <Typography variant="mono">{formatJod(bid.amount)}</Typography> },
    {
      key: 'truck',
      header: 'الشاحنة',
      render: (bid) =>
        bid.truck_plate ? (
          <Typography variant="mono" dir="ltr">
            {bid.truck_plate}
          </Typography>
        ) : (
          '—'
        ),
    },
    { key: 'status', header: 'العرض', render: (bid) => <StatusChip status={bid.status} type="bid" /> },
    { key: 'shipmentStatus', header: 'الشحنة', render: (bid) => <StatusChip status={bid.shipment_status} /> },
    {
      key: 'actions',
      header: '',
      align: 'left',
      render: (bid) => {
        const locked = bid.status === 'accepted';
        return (
          <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'flex-end' }}>
            <Tooltip title={locked ? 'العرض المقبول لا يُعدّل' : 'تعديل'}>
              <span>
                <IconButton size="small" disabled={locked} onClick={() => setEditing(bid)} aria-label="تعديل العرض">
                  <EditOutlinedIcon fontSize="small" />
                </IconButton>
              </span>
            </Tooltip>
            <Tooltip title={locked ? 'العرض المقبول لا يُحذف' : 'حذف'}>
              <span>
                <IconButton size="small" color="error" disabled={locked} onClick={() => setDeleteTarget(bid)} aria-label="حذف العرض">
                  <DeleteOutlineOutlinedIcon fontSize="small" />
                </IconButton>
              </span>
            </Tooltip>
          </Box>
        );
      },
    },
  ];

  return (
    <>
      <title>العروض — دَرْب</title>
      <PageHeader
        eyebrow="الإدارة"
        title="العروض"
        description="كل العروض المقدّمة على المنصة. العروض المقبولة مقفلة لأنها مرتبطة بشحنة نشطة."
      />
      <SearchFilterBar
        searchValue={list.searchInput}
        onSearchChange={list.onSearchChange}
        searchPlaceholder="ابحث بالشحنة أو الناقل"
        onFilterChange={list.onFilterChange}
        filters={[{ name: 'status', label: 'حالة العرض', value: list.filters.status, options: toOptions(BID_STATUS) }]}
      />
      <DataTable columns={columns} rows={data} loading={loading} error={error} onRetry={refetch} emptyTitle="لا توجد عروض مطابقة" />
      <PaginationBar meta={meta} onPageChange={list.setPage} />

      {editing && (
        <EditBidDialog
          bid={editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            refetch();
          }}
        />
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="حذف العرض؟"
        description="سيُحذف العرض نهائياً. يمكن للناقل تقديم عرض جديد ما دامت الشحنة مفتوحة."
        confirmLabel="حذف"
        danger
        loading={busy}
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </>
  );
}