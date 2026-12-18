import { useCallback, useState } from 'react';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/common/DataTable';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import TruckDialog from '../../components/trucks/TruckDialog';
import useFetch from '../../hooks/useFetch';
import useNotify from '../../hooks/useNotify';
import { deleteTruck, listMyTrucks } from '../../api/trucks.api';
import { getErrorMessage } from '../../api/errors';
import { categoryLabel } from '../../constants/categories';
import { assetUrl } from '../../utils/assets';
import { formatKg } from '../../utils/format';

export default function TrucksPage() {
  const notify = useNotify();
  const fetcher = useCallback(({ signal }) => listMyTrucks({ signal }), []);
  const { data, loading, error, refetch } = useFetch(fetcher);

  const [editing, setEditing] = useState(undefined);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [busy, setBusy] = useState(false);

  const handleDelete = async () => {
    setBusy(true);
    try {
      await deleteTruck(deleteTarget.id);
      notify('تم حذف الشاحنة');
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
      key: 'truck',
      header: 'الشاحنة',
      render: (truck) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Avatar variant="rounded" src={assetUrl(truck.image_url)} sx={{ width: 48, height: 48, bgcolor: 'background.paper', color: 'text.secondary' }}>
            <LocalShippingOutlinedIcon fontSize="small" />
          </Avatar>
          <Box>
            <Typography variant="mono" dir="ltr" sx={{ display: 'block', fontWeight: 500 }}>
              {truck.plate_number}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {truck.model || 'بدون موديل'}
            </Typography>
          </Box>
        </Box>
      ),
    },
    { key: 'category', header: 'النوع', render: (truck) => categoryLabel(truck.category_name) },
    { key: 'capacity', header: 'الحمولة القصوى', render: (truck) => <Typography variant="mono">{formatKg(truck.capacity_kg)}</Typography> },
    {
      key: 'status',
      header: 'الحالة',
      render: (truck) => (
        <Chip
          size="small"
          variant="outlined"
          color={truck.is_active ? 'success' : 'default'}
          label={truck.is_active ? 'متاحة' : 'موقوفة'}
        />
      ),
    },
    {
      key: 'actions',
      header: '',
      align: 'left',
      render: (truck) => (
        <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'flex-end' }}>
          <Tooltip title="تعديل">
            <IconButton size="small" onClick={() => setEditing(truck)} aria-label={`تعديل ${truck.plate_number}`}>
              <EditOutlinedIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title="حذف">
            <IconButton size="small" color="error" onClick={() => setDeleteTarget(truck)} aria-label={`حذف ${truck.plate_number}`}>
              <DeleteOutlineOutlinedIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>
      ),
    },
  ];

  return (
    <>
      <title>شاحناتي — دَرْب</title>
      <PageHeader
        eyebrow="الأسطول"
        title="شاحناتي"
        description="الشاحنات التي تقدّم بها عروضك. الشاحنة الموقوفة لا تظهر عند تقديم العروض."
        actions={
          <Button variant="contained" onClick={() => setEditing(null)}>
            إضافة شاحنة
          </Button>
        }
      />
      <DataTable
        columns={columns}
        rows={data}
        loading={loading}
        error={error}
        onRetry={refetch}
        emptyTitle="لم تضف أي شاحنة بعد"
        emptyDescription="أضف شاحنتك لتتمكن من تقديم العروض على الحمولات."
        emptyAction={
          <Button variant="outlined" color="inherit" onClick={() => setEditing(null)}>
            إضافة شاحنة
          </Button>
        }
      />

      {editing !== undefined && (
        <TruckDialog
          truck={editing}
          onClose={() => setEditing(undefined)}
          onSaved={() => {
            setEditing(undefined);
            refetch();
          }}
        />
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`حذف الشاحنة ${deleteTarget?.plate_number ?? ''}؟`}
        description="لا يمكن التراجع عن الحذف. العروض السابقة بهذه الشاحنة تبقى بدون شاحنة مرتبطة."
        confirmLabel="حذف"
        danger
        loading={busy}
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </>
  );
}