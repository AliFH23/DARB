import { useCallback, useState } from 'react';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
import PageHeader from '../../components/common/PageHeader';
import SearchFilterBar from '../../components/common/SearchFilterBar';
import DataTable from '../../components/common/DataTable';
import PaginationBar from '../../components/common/PaginationBar';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import useAuth from '../../hooks/useAuth';
import useFetch from '../../hooks/useFetch';
import useListParams from '../../hooks/useListParams';
import useNotify from '../../hooks/useNotify';
import { listUsers, setUserVerified, updateUserStatus } from '../../api/admin.api';
import { getErrorMessage } from '../../api/errors';
import { cityLabel } from '../../constants/cities';
import { assetUrl } from '../../utils/assets';
import { formatDate } from '../../utils/format';

const ROLE_OPTIONS = [
  { value: 'user', label: 'مستخدم' },
  { value: 'admin', label: 'مدير' },
];
const STATUS_OPTIONS = [
  { value: 'active', label: 'نشط' },
  { value: 'suspended', label: 'موقوف' },
];
const VERIFIED_OPTIONS = [
  { value: 'true', label: 'موثّق' },
  { value: 'false', label: 'غير موثّق' },
];

export default function UsersPage() {
  const { user: currentUser } = useAuth();
  const notify = useNotify();
  const list = useListParams({ role: '', status: '', isVerified: '' });
  const fetcher = useCallback(({ signal }) => listUsers(list.params, { signal }), [list.params]);
  const { data, meta, loading, error, refetch } = useFetch(fetcher);

  const [confirm, setConfirm] = useState(null);
  const [busy, setBusy] = useState(false);

  const runConfirmed = async () => {
    setBusy(true);
    try {
      await confirm.action();
      notify(confirm.success);
      setConfirm(null);
      refetch();
    } catch (err) {
      notify(getErrorMessage(err), 'error');
    } finally {
      setBusy(false);
    }
  };

  const askVerify = (user) =>
    setConfirm({
      title: user.is_verified ? `إلغاء توثيق ${user.full_name}؟` : `توثيق ${user.full_name}؟`,
      description: user.is_verified
        ? 'ستختفي علامة التوثيق من عروضه.'
        : 'تظهر علامة التوثيق بجانب اسمه في كل عرض يقدّمه.',
      confirmLabel: user.is_verified ? 'إلغاء التوثيق' : 'توثيق',
      success: user.is_verified ? 'تم إلغاء التوثيق' : 'تم توثيق الحساب',
      action: () => setUserVerified(user.id, !user.is_verified),
    });

  const askStatus = (user) => {
    const suspending = user.status === 'active';
    setConfirm({
      title: suspending ? `إيقاف حساب ${user.full_name}؟` : `تفعيل حساب ${user.full_name}؟`,
      description: suspending
        ? 'سيُسجَّل خروجه من كل الأجهزة فوراً، ولن يتمكن من الدخول حتى يُعاد تفعيله.'
        : 'سيتمكن من تسجيل الدخول واستخدام المنصة من جديد.',
      confirmLabel: suspending ? 'إيقاف الحساب' : 'تفعيل الحساب',
      danger: suspending,
      success: suspending ? 'تم إيقاف الحساب' : 'تم تفعيل الحساب',
      action: () => updateUserStatus(user.id, suspending ? 'suspended' : 'active'),
    });
  };

  const columns = [
    {
      key: 'user',
      header: 'المستخدم',
      render: (user) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Avatar src={assetUrl(user.avatar_url)} sx={{ width: 36, height: 36, bgcolor: 'primary.main', color: 'primary.contrastText' }}>
            {user.full_name[0]}
          </Avatar>
          <Box sx={{ minWidth: 0 }}>
            <Typography sx={{ fontWeight: 600 }}>{user.full_name}</Typography>
            <Typography variant="caption" color="text.secondary" dir="ltr" sx={{ display: 'block' }}>
              {user.email}
            </Typography>
          </Box>
        </Box>
      ),
    },
    { key: 'city', header: 'المدينة', render: (user) => (user.city ? cityLabel(user.city) : '—') },
    {
      key: 'role',
      header: 'الدور',
      render: (user) => (user.role === 'admin' ? <Chip size="small" label="مدير" color="secondary" variant="outlined" /> : 'مستخدم'),
    },
    {
      key: 'activity',
      header: 'النشاط',
      render: (user) => (
        <Typography variant="body2" color="text.secondary" className="tabular">
          {user.shipments_count} شحنة · {user.trucks_count} شاحنة
        </Typography>
      ),
    },
    { key: 'joined', header: 'الانضمام', render: (user) => formatDate(user.created_at) },
    {
      key: 'state',
      header: 'الحالة',
      render: (user) => (
        <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
          <Chip
            size="small"
            variant="outlined"
            color={user.status === 'active' ? 'success' : 'error'}
            label={user.status === 'active' ? 'نشط' : 'موقوف'}
          />
          {user.is_verified && <Chip size="small" variant="outlined" color="primary" label="موثّق" />}
        </Box>
      ),
    },
    {
      key: 'actions',
      header: '',
      align: 'left',
      render: (user) =>
        user.id !== currentUser.id && (
          <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'flex-end' }}>
            <Button size="small" color="inherit" onClick={() => askVerify(user)}>
              {user.is_verified ? 'إلغاء التوثيق' : 'توثيق'}
            </Button>
            {user.role !== 'admin' && (
              <Button size="small" color={user.status === 'active' ? 'error' : 'success'} onClick={() => askStatus(user)}>
                {user.status === 'active' ? 'إيقاف' : 'تفعيل'}
              </Button>
            )}
          </Box>
        ),
    },
  ];

  return (
    <>
      <title>المستخدمون — دَرْب</title>
      <PageHeader eyebrow="الإدارة" title="المستخدمون" description="توثيق الناقلين، وإيقاف الحسابات المخالفة أو إعادة تفعيلها." />
      <SearchFilterBar
        searchValue={list.searchInput}
        onSearchChange={list.onSearchChange}
        searchPlaceholder="ابحث بالاسم أو البريد"
        onFilterChange={list.onFilterChange}
        filters={[
          { name: 'role', label: 'الدور', value: list.filters.role, options: ROLE_OPTIONS },
          { name: 'status', label: 'الحالة', value: list.filters.status, options: STATUS_OPTIONS },
          { name: 'isVerified', label: 'التوثيق', value: list.filters.isVerified, options: VERIFIED_OPTIONS },
        ]}
      />
      <DataTable
        columns={columns}
        rows={data}
        loading={loading}
        error={error}
        onRetry={refetch}
        emptyTitle="لا يوجد مستخدمون بهذه المواصفات"
      />
      <PaginationBar meta={meta} onPageChange={list.setPage} />
      <ConfirmDialog
        open={Boolean(confirm)}
        title={confirm?.title}
        description={confirm?.description}
        confirmLabel={confirm?.confirmLabel}
        danger={confirm?.danger}
        loading={busy}
        onConfirm={runConfirmed}
        onClose={() => setConfirm(null)}
      />
    </>
  );
}