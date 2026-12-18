import { useCallback, useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import IconButton from '@mui/material/IconButton';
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
import useFetch from '../../hooks/useFetch';
import useListParams from '../../hooks/useListParams';
import useNotify from '../../hooks/useNotify';
import { createCategory, deleteCategory, listCategories, updateCategory } from '../../api/categories.api';
import { getErrorMessage } from '../../api/errors';
import { categoryLabel } from '../../constants/categories';
import { formatTrucks } from '../../utils/format';

function CategoryDialog({ category, onClose, onSaved }) {
  const notify = useNotify();
  const [form, setForm] = useState({ name: category?.name ?? '', description: category?.description ?? '' });
  const [error, setError] = useState('');
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const name = form.name.trim();
    if (name.length < 2 || name.length > 50) {
      setError('الاسم بين 2 و50 حرفاً');
      return;
    }

    setSubmitting(true);
    setServerError('');
    try {
      const payload = { name, description: form.description.trim() };
      if (category) {
        await updateCategory(category.id, payload);
        notify('تم تحديث النوع');
      } else {
        await createCategory(payload);
        notify('تمت إضافة النوع');
      }
      onSaved();
    } catch (err) {
      setServerError(getErrorMessage(err));
      setSubmitting(false);
    }
  };

  return (
    <Dialog open onClose={submitting ? undefined : onClose} maxWidth="xs" fullWidth>
      <Box component="form" noValidate onSubmit={handleSubmit}>
        <DialogTitle sx={{ fontWeight: 600 }}>{category ? 'تعديل نوع الشاحنة' : 'إضافة نوع شاحنة'}</DialogTitle>
        <DialogContent sx={{ display: 'grid', gap: 2.5, pt: '8px !important' }}>
          {serverError && (
            <Alert severity="error" variant="outlined">
              {serverError}
            </Alert>
          )}
          <TextField
            label="الاسم (بالإنجليزية)"
            value={form.name}
            onChange={(event) => {
              setForm((current) => ({ ...current, name: event.target.value }));
              setError('');
            }}
            error={Boolean(error)}
            helperText={error || 'يُستخدم كمعرّف ثابت، مثل: Tanker'}
            slotProps={{ htmlInput: { dir: 'ltr' } }}
            fullWidth
          />
          <TextField
            label="الوصف"
            value={form.description}
            onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
            multiline
            minRows={3}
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

export default function CategoriesPage() {
  const notify = useNotify();
  const list = useListParams();
  const fetcher = useCallback(({ signal }) => listCategories(list.params, { signal }), [list.params]);
  const { data, meta, loading, error, refetch } = useFetch(fetcher);

  const [editing, setEditing] = useState(undefined);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [busy, setBusy] = useState(false);

  const handleDelete = async () => {
    setBusy(true);
    try {
      await deleteCategory(deleteTarget.id);
      notify('تم حذف النوع');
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
      key: 'name',
      header: 'النوع',
      render: (category) => (
        <>
          <Typography sx={{ fontWeight: 600 }}>{categoryLabel(category.name)}</Typography>
          <Typography variant="mono" color="text.secondary" dir="ltr" sx={{ fontSize: '0.75rem' }}>
            {category.name}
          </Typography>
        </>
      ),
    },
    {
      key: 'description',
      header: 'الوصف',
      render: (category) => (
        <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 420 }}>
          {category.description || '—'}
        </Typography>
      ),
    },
    { key: 'trucks', header: 'على المنصة', render: (category) => formatTrucks(category.trucks_count) },
    {
      key: 'actions',
      header: '',
      align: 'left',
      render: (category) => (
        <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'flex-end' }}>
          <Tooltip title="تعديل">
            <IconButton size="small" onClick={() => setEditing(category)} aria-label={`تعديل ${category.name}`}>
              <EditOutlinedIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title={category.trucks_count ? 'مستخدم في شاحنات' : 'حذف'}>
            <span>
              <IconButton
                size="small"
                color="error"
                disabled={category.trucks_count > 0}
                onClick={() => setDeleteTarget(category)}
                aria-label={`حذف ${category.name}`}
              >
                <DeleteOutlineOutlinedIcon fontSize="small" />
              </IconButton>
            </span>
          </Tooltip>
        </Box>
      ),
    },
  ];

  return (
    <>
      <title>أنواع الشاحنات — دَرْب</title>
      <PageHeader
        eyebrow="الإدارة"
        title="أنواع الشاحنات"
        description="الأنواع التي يختارها الناقلون لشاحناتهم وأصحاب البضائع لحمولاتهم."
        actions={
          <Button variant="contained" onClick={() => setEditing(null)}>
            إضافة نوع
          </Button>
        }
      />
      <SearchFilterBar searchValue={list.searchInput} onSearchChange={list.onSearchChange} searchPlaceholder="ابحث بالاسم" />
      <DataTable columns={columns} rows={data} loading={loading} error={error} onRetry={refetch} emptyTitle="لا توجد أنواع مطابقة" />
      <PaginationBar meta={meta} onPageChange={list.setPage} />

      {editing !== undefined && (
        <CategoryDialog
          category={editing}
          onClose={() => setEditing(undefined)}
          onSaved={() => {
            setEditing(undefined);
            refetch();
          }}
        />
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`حذف النوع "${deleteTarget ? categoryLabel(deleteTarget.name) : ''}"؟`}
        description="لا يمكن التراجع عن الحذف."
        confirmLabel="حذف"
        danger
        loading={busy}
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </>
  );
}