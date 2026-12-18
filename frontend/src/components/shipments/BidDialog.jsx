import { useCallback, useState } from 'react';
import { Link as RouterLink } from 'react-router';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import MenuItem from '@mui/material/MenuItem';
import Skeleton from '@mui/material/Skeleton';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import useFetch from '../../hooks/useFetch';
import useNotify from '../../hooks/useNotify';
import { listMyTrucks } from '../../api/trucks.api';
import { createBid } from '../../api/shipments.api';
import { getErrorMessage } from '../../api/errors';
import { categoryLabel } from '../../constants/categories';
import { formatKg } from '../../utils/format';
import RouteLabel from '../common/RouteLabel';

export default function BidDialog({ shipment, onClose, onSubmitted }) {
  const notify = useNotify();
  const fetchTrucks = useCallback(({ signal }) => listMyTrucks({ signal }), []);
  const { data: trucks, loading } = useFetch(fetchTrucks);

  const [form, setForm] = useState({ amount: shipment.budget ?? '', truckId: '', note: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const activeTrucks = (trucks ?? []).filter((truck) => truck.is_active);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: '' }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const next = {};
    if (!(Number(form.amount) > 0)) next.amount = 'أدخل مبلغاً أكبر من صفر';
    if (!form.truckId) next.truckId = 'اختر الشاحنة التي سترسلها';
    setErrors(next);
    if (Object.keys(next).length) return;

    setSubmitting(true);
    setServerError('');
    try {
      await createBid(shipment.id, {
        amount: Number(form.amount),
        truckId: form.truckId,
        note: form.note.trim(),
      });
      notify('تم إرسال عرضك. ستصلك النتيجة عند قرار صاحب الشحنة.');
      onSubmitted();
    } catch (error) {
      setServerError(getErrorMessage(error));
      setSubmitting(false);
    }
  };

  return (
    <Dialog open onClose={submitting ? undefined : onClose} maxWidth="sm" fullWidth>
      <Box component="form" noValidate onSubmit={handleSubmit}>
        <DialogTitle sx={{ fontWeight: 600 }}>تقديم عرض</DialogTitle>
        <DialogContent sx={{ display: 'grid', gap: 2.5 }}>
          <Box sx={{ p: 2, border: 1, borderColor: 'divider', borderRadius: 1.5 }}>
            <RouteLabel from={shipment.origin_city} to={shipment.destination_city} />
            <Typography variant="body2" color="text.secondary">
              {shipment.title} · {formatKg(shipment.cargo_weight_kg)} · {categoryLabel(shipment.category_name)}
            </Typography>
          </Box>

          {serverError && (
            <Alert severity="error" variant="outlined">
              {serverError}
            </Alert>
          )}

          {loading && !trucks ? (
            <Skeleton height={56} />
          ) : activeTrucks.length ? (
            <TextField
              select
              label="الشاحنة"
              name="truckId"
              value={form.truckId}
              onChange={handleChange}
              error={Boolean(errors.truckId)}
              helperText={errors.truckId || 'تُقبل فقط شاحنة تتسع للحمولة وتطابق النوع المطلوب.'}
              fullWidth
            >
              {activeTrucks.map((truck) => {
                const tooSmall = truck.capacity_kg < shipment.cargo_weight_kg;
                return (
                  <MenuItem key={truck.id} value={truck.id} disabled={tooSmall}>
                    <Box component="span" dir="ltr" sx={{ fontFamily: 'monospace', ml: 1 }}>
                      {truck.plate_number}
                    </Box>
                    · {categoryLabel(truck.category_name)} · {formatKg(truck.capacity_kg)}
                    {tooSmall && ' (لا تتسع)'}
                  </MenuItem>
                );
              })}
            </TextField>
          ) : (
            <Alert
              severity="info"
              variant="outlined"
              action={
                <Button component={RouterLink} to="/app/trucks" color="inherit" size="small">
                  إضافة شاحنة
                </Button>
              }
            >
              أضف شاحنة مفعّلة أولاً لتتمكن من تقديم العروض.
            </Alert>
          )}

          <TextField
            label="المبلغ (دينار)"
            name="amount"
            type="number"
            value={form.amount}
            onChange={handleChange}
            error={Boolean(errors.amount)}
            helperText={errors.amount || (shipment.budget ? `ميزانية صاحب الشحنة: ${shipment.budget} د.أ` : '')}
            slotProps={{ htmlInput: { min: 1, step: '0.5', dir: 'ltr' } }}
            fullWidth
          />

          <TextField
            label="ملاحظة لصاحب الشحنة (اختياري)"
            name="note"
            value={form.note}
            onChange={handleChange}
            multiline
            minRows={2}
            placeholder="مثال: أستطيع التحميل صباح الموعد مباشرة"
            fullWidth
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={onClose} color="inherit" disabled={submitting}>
            تراجع
          </Button>
          <Button type="submit" variant="contained" color="secondary" disabled={submitting || !activeTrucks.length}>
            {submitting ? 'جارٍ الإرسال…' : 'إرسال العرض'}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
}