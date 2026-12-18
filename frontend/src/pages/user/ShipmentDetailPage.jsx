import { useCallback, useState } from 'react';
import { Link as RouterLink, useParams } from 'react-router';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import VerifiedOutlinedIcon from '@mui/icons-material/VerifiedOutlined';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import DataTable from '../../components/common/DataTable';
import ErrorState from '../../components/common/ErrorState';
import RouteLabel from '../../components/common/RouteLabel';
import StatusChip from '../../components/common/StatusChip';
import BidDialog from '../../components/shipments/BidDialog';
import useAuth from '../../hooks/useAuth';
import useFetch from '../../hooks/useFetch';
import useNotify from '../../hooks/useNotify';
import {
  cancelShipment,
  getShipment,
  listShipmentBids,
  regenerateOtp,
  startShipment,
  verifyDelivery,
} from '../../api/shipments.api';
import { acceptBid } from '../../api/bids.api';
import { getErrorMessage } from '../../api/errors';
import { categoryLabel } from '../../constants/categories';
import { cityLabel } from '../../constants/cities';
import { assetUrl } from '../../utils/assets';
import { formatDate, formatDateTime, formatJod, formatKg } from '../../utils/format';

function DetailList({ items }) {
  return (
    <Box component="dl" sx={{ m: 0 }}>
      {items
        .filter((item) => item.value !== undefined && item.value !== null && item.value !== '')
        .map((item) => (
          <Box
            key={item.label}
            sx={{ display: 'grid', gridTemplateColumns: '160px 1fr', gap: 2, py: 1.75, borderBottom: 1, borderColor: 'divider' }}
          >
            <Typography component="dt" variant="body2" color="text.secondary">
              {item.label}
            </Typography>
            <Typography component="dd" sx={{ m: 0 }}>
              {item.value}
            </Typography>
          </Box>
        ))}
    </Box>
  );
}

function OtpBox({ otp, onRegenerate }) {
  return (
    <Box sx={{ p: 3, border: 1, borderColor: 'secondary.main', borderRadius: 1.5 }}>
      <Typography variant="overline" color="secondary.main">
        رمز التسليم
      </Typography>
      <Box dir="ltr" sx={{ display: 'flex', gap: 1, my: 2, justifyContent: 'center' }}>
        {otp.split('').map((digit, index) => (
          <Typography
            key={index}
            variant="mono"
            sx={{
              width: 52,
              height: 64,
              display: 'grid',
              placeItems: 'center',
              fontSize: '2rem',
              border: 1,
              borderColor: 'divider',
              borderRadius: 1,
              bgcolor: 'background.paper',
            }}
          >
            {digit}
          </Typography>
        ))}
      </Box>
      <Typography variant="body2" color="text.secondary">
        أعطِ هذا الرمز لمن سيستلم البضاعة فقط. لا تشاركه مع السائق قبل وصول البضاعة.
      </Typography>
      <Button size="small" color="inherit" sx={{ mt: 1.5, px: 0 }} onClick={onRegenerate}>
        توليد رمز جديد
      </Button>
    </Box>
  );
}

function VerifyDeliveryForm({ shipmentId, onVerified }) {
  const notify = useNotify();
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!/^\d{4}$/.test(otp)) {
      setError('الرمز من أربعة أرقام');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      await verifyDelivery(shipmentId, otp);
      notify('تم تأكيد التسليم. أُغلقت الشحنة.');
      onVerified();
    } catch (err) {
      setError(getErrorMessage(err));
      setSubmitting(false);
    }
  };

  return (
    <Box component="form" noValidate onSubmit={handleSubmit} sx={{ p: 3, border: 1, borderColor: 'divider', borderRadius: 1.5 }}>
      <Typography variant="h5" component="h2">
        تأكيد التسليم
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
        اطلب الرمز من المستلم عند تسليم البضاعة.
      </Typography>
      <TextField
        value={otp}
        onChange={(event) => setOtp(event.target.value.replace(/\D/g, '').slice(0, 4))}
        placeholder="0000"
        error={Boolean(error)}
        helperText={error}
        fullWidth
        sx={{ mt: 2 }}
        slotProps={{
          htmlInput: {
            dir: 'ltr',
            inputMode: 'numeric',
            autoComplete: 'one-time-code',
            'aria-label': 'رمز التسليم',
            style: { textAlign: 'center', fontFamily: 'monospace', fontSize: '1.75rem', letterSpacing: '0.5em' },
          },
        }}
      />
      <Button type="submit" variant="contained" color="secondary" fullWidth sx={{ mt: 2 }} disabled={submitting}>
        {submitting ? 'جارٍ التحقق…' : 'تأكيد التسليم'}
      </Button>
    </Box>
  );
}

function BidsSection({ shipment, onAccept }) {
  const fetcher = useCallback(({ signal }) => listShipmentBids(shipment.id, { signal }), [shipment.id]);
  const { data, loading, error, refetch } = useFetch(fetcher);

  const columns = [
    {
      key: 'carrier',
      header: 'الناقل',
      render: (bid) => (
        <>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <Typography sx={{ fontWeight: 600 }}>{bid.carrier_name}</Typography>
            {bid.carrier_verified && <VerifiedOutlinedIcon color="primary" sx={{ fontSize: 18 }} titleAccess="موثّق" />}
          </Box>
          <Typography variant="caption" color="text.secondary">
            {bid.carrier_city ? cityLabel(bid.carrier_city) : ''}
          </Typography>
        </>
      ),
    },
    {
      key: 'truck',
      header: 'الشاحنة',
      render: (bid) =>
        bid.truck_plate ? (
          <>
            <Typography variant="mono" dir="ltr" sx={{ display: 'block' }}>
              {bid.truck_plate}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {categoryLabel(bid.truck_category)} · {formatKg(bid.truck_capacity_kg)}
            </Typography>
          </>
        ) : (
          '—'
        ),
    },
    { key: 'amount', header: 'المبلغ', render: (bid) => <Typography variant="mono">{formatJod(bid.amount)}</Typography> },
    { key: 'note', header: 'ملاحظة', render: (bid) => bid.note || '—' },
    { key: 'status', header: 'الحالة', render: (bid) => <StatusChip status={bid.status} type="bid" /> },
    {
      key: 'actions',
      header: '',
      align: 'left',
      render: (bid) =>
        shipment.status === 'pending' &&
        bid.status === 'pending' && (
          <Button size="small" variant="contained" onClick={() => onAccept(bid, refetch)}>
            قبول
          </Button>
        ),
    },
  ];

  return (
    <Box component="section" sx={{ mt: 6 }}>
      <Typography variant="h4" component="h2" sx={{ mb: 2 }}>
        العروض
      </Typography>
      <DataTable
        columns={columns}
        rows={data}
        loading={loading}
        error={error}
        onRetry={refetch}
        emptyTitle="لم تصل عروض بعد"
        emptyDescription="الناقلون على هذا الخط يرون حمولتك الآن. العروض تظهر هنا فور وصولها."
      />
    </Box>
  );
}

export default function ShipmentDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const notify = useNotify();

  const fetcher = useCallback(({ signal }) => getShipment(id, { signal }), [id]);
  const { data: shipment, loading, error, refetch } = useFetch(fetcher);

  const [confirm, setConfirm] = useState(null);
  const [busy, setBusy] = useState(false);
  const [bidOpen, setBidOpen] = useState(false);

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

  if (error) {
    return (
      <>
        <Button component={RouterLink} to="/app/shipments" startIcon={<ArrowForwardRoundedIcon />} color="inherit" sx={{ mb: 3 }}>
          العودة للشحنات
        </Button>
        <ErrorState message={error} onRetry={refetch} />
      </>
    );
  }

  if (loading && !shipment) {
    return (
      <>
        <Skeleton width="40%" height={56} />
        <Skeleton width="60%" />
        <Skeleton variant="rectangular" height={280} sx={{ mt: 4, borderRadius: 1.5 }} />
      </>
    );
  }

  const isOwner = shipment.shipper_id === user.id;
  const isCarrier = shipment.carrier_id === user.id;
  const isActive = ['accepted', 'in_transit'].includes(shipment.status);

  const details = [
    { label: 'نوع البضاعة', value: shipment.title },
    { label: 'الوزن', value: <Typography variant="mono">{formatKg(shipment.cargo_weight_kg)}</Typography> },
    { label: 'نوع الشاحنة', value: shipment.category_name ? categoryLabel(shipment.category_name) : 'أي نوع' },
    { label: 'تاريخ التحميل', value: formatDate(shipment.pickup_date) },
    { label: 'الميزانية', value: shipment.budget && <Typography variant="mono">{formatJod(shipment.budget)}</Typography> },
    {
      label: 'المبلغ المتفق عليه',
      value: shipment.agreed_price && <Typography variant="mono">{formatJod(shipment.agreed_price)}</Typography>,
    },
    { label: 'صاحب الشحنة', value: shipment.shipper_name },
    { label: 'هاتف صاحب الشحنة', value: shipment.shipper_phone && <span dir="ltr">{shipment.shipper_phone}</span> },
    { label: 'الناقل', value: shipment.carrier_name },
    { label: 'هاتف الناقل', value: shipment.carrier_phone && <span dir="ltr">{shipment.carrier_phone}</span> },
    { label: 'الشاحنة', value: shipment.truck_plate && <span dir="ltr">{shipment.truck_plate}</span> },
    { label: 'تاريخ القبول', value: shipment.accepted_at && formatDateTime(shipment.accepted_at) },
    { label: 'تاريخ التسليم', value: shipment.delivered_at && formatDateTime(shipment.delivered_at) },
    { label: 'تفاصيل إضافية', value: shipment.description },
  ];

  const openAccept = (bid, refetchBids) =>
    setConfirm({
      title: `قبول عرض ${bid.carrier_name}؟`,
      description: `المبلغ ${formatJod(bid.amount)}. سيتم رفض باقي العروض تلقائياً، وستحصل على رمز التسليم.`,
      confirmLabel: 'قبول العرض',
      success: 'تم قبول العرض. رمز التسليم ظاهر الآن في الصفحة.',
      action: async () => {
        await acceptBid(bid.id);
        refetchBids();
      },
    });

  return (
    <>
      <title>{`${shipment.title} — دَرْب`}</title>

      <Button component={RouterLink} to="/app/shipments" startIcon={<ArrowForwardRoundedIcon />} color="inherit" sx={{ mb: 3, px: 0 }}>
        العودة للشحنات
      </Button>

      <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', justifyContent: 'space-between', gap: 2 }}>
        <Box>
          <Typography variant="mono" color="text.secondary" sx={{ fontSize: '0.8rem' }}>
            #{String(shipment.id).padStart(5, '0')}
          </Typography>
          <RouteLabel from={shipment.origin_city} to={shipment.destination_city} variant="h3" />
          <Typography color="text.secondary" sx={{ mt: 0.5 }}>
            {shipment.title}
          </Typography>
        </Box>
        <StatusChip status={shipment.status} />
      </Box>

      <Box sx={{ mt: 4, display: 'grid', gap: { xs: 4, md: 6 }, gridTemplateColumns: { xs: '1fr', md: '1.4fr 1fr' }, alignItems: 'start' }}>
        <Box>
          <DetailList items={details} />
          {shipment.image_url && (
            <Box
              component="img"
              src={assetUrl(shipment.image_url)}
              alt={shipment.title}
              sx={{ mt: 3, width: '100%', maxHeight: 360, objectFit: 'cover', borderRadius: 1.5, border: 1, borderColor: 'divider' }}
            />
          )}
        </Box>

        <Stack spacing={2}>
          {isOwner && isActive && shipment.delivery_otp && (
            <OtpBox
              otp={shipment.delivery_otp}
              onRegenerate={() =>
                setConfirm({
                  title: 'توليد رمز جديد؟',
                  description: 'سيتوقف الرمز الحالي عن العمل. أعطِ الرمز الجديد للمستلم.',
                  confirmLabel: 'توليد رمز جديد',
                  success: 'تم توليد رمز جديد.',
                  action: () => regenerateOtp(shipment.id),
                })
              }
            />
          )}

          {isCarrier && shipment.status === 'accepted' && (
            <Box sx={{ p: 3, border: 1, borderColor: 'divider', borderRadius: 1.5 }}>
              <Typography variant="h5" component="h2">
                جاهز للانطلاق؟
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                بعد تحميل البضاعة، ابدأ الرحلة ليعرف صاحب الشحنة أنها في الطريق.
              </Typography>
              <Button
                variant="contained"
                fullWidth
                sx={{ mt: 2 }}
                onClick={() =>
                  setConfirm({
                    title: 'بدء الرحلة؟',
                    description: 'تأكّد أنك حمّلت البضاعة كاملة قبل البدء.',
                    confirmLabel: 'بدء الرحلة',
                    success: 'الشحنة الآن في الطريق.',
                    action: () => startShipment(shipment.id),
                  })
                }
              >
                بدء الرحلة
              </Button>
            </Box>
          )}

          {isCarrier && shipment.status === 'in_transit' && (
            <VerifyDeliveryForm shipmentId={shipment.id} onVerified={refetch} />
          )}

          {!isOwner && !isCarrier && shipment.status === 'pending' && (
            <Button variant="contained" color="secondary" size="large" onClick={() => setBidOpen(true)}>
              قدّم عرضاً على هذه الحمولة
            </Button>
          )}

          {shipment.status === 'delivered' && (
            <Alert severity="success" variant="outlined">
              تم تسليم هذه الشحنة وإغلاقها بالرمز.
            </Alert>
          )}

          {shipment.status === 'cancelled' && (
            <Alert severity="info" variant="outlined">
              أُلغيت هذه الشحنة.
            </Alert>
          )}

          {isOwner && ['pending', 'accepted'].includes(shipment.status) && (
            <Button
              color="error"
              variant="outlined"
              onClick={() =>
                setConfirm({
                  title: 'إلغاء الشحنة؟',
                  description: 'ستُرفض كل العروض المفتوحة، ولا يمكن التراجع عن الإلغاء.',
                  confirmLabel: 'إلغاء الشحنة',
                  danger: true,
                  success: 'تم إلغاء الشحنة.',
                  action: () => cancelShipment(shipment.id),
                })
              }
            >
              إلغاء الشحنة
            </Button>
          )}
        </Stack>
      </Box>

      {isOwner && <BidsSection shipment={shipment} onAccept={openAccept} />}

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

      {bidOpen && (
        <BidDialog
          shipment={shipment}
          onClose={() => setBidOpen(false)}
          onSubmitted={() => {
            setBidOpen(false);
            refetch();
          }}
        />
      )}
    </>
  );
}