import { useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import FormControlLabel from '@mui/material/FormControlLabel';
import MenuItem from '@mui/material/MenuItem';
import Switch from '@mui/material/Switch';
import TextField from '@mui/material/TextField';
import ImageUpload from '../common/ImageUpload';
import useCategories from '../../hooks/useCategories';
import useNotify from '../../hooks/useNotify';
import { createTruck, updateTruck } from '../../api/trucks.api';
import { getErrorMessage } from '../../api/errors';
import { assetUrl } from '../../utils/assets';

const PLATE_RE = /^\d{1,2}-\d{3,6}$/;

export default function TruckDialog({ truck, onClose, onSaved }) {
  const notify = useNotify();
  const { options: categoryOptions } = useCategories();
  const isEdit = Boolean(truck);

  const [form, setForm] = useState({
    categoryId: truck?.category_id ?? '',
    plateNumber: truck?.plate_number ?? '',
    model: truck?.model ?? '',
    capacityKg: truck?.capacity_kg ?? '',
    isActive: truck?.is_active ?? true,
  });
  const [image, setImage] = useState(null);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: '' }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const next = {};
    const capacity = Number(form.capacityKg);
    if (!form.categoryId) next.categoryId = 'اختر نوع الشاحنة';
    if (!PLATE_RE.test(form.plateNumber.trim())) next.plateNumber = 'الصيغة: 10-12345';
    if (!(capacity >= 1 && capacity <= 60000)) next.capacityKg = 'الحمولة بين 1 و60,000 كغ';
    setErrors(next);
    if (Object.keys(next).length) return;

    const payload = {
      categoryId: form.categoryId,
      plateNumber: form.plateNumber.trim(),
      model: form.model.trim(),
      capacityKg: capacity,
      ...(isEdit && { isActive: form.isActive }),
    };

    setSubmitting(true);
    setServerError('');
    try {
      if (isEdit) {
        await updateTruck(truck.id, payload, image);
        notify('تم تحديث بيانات الشاحنة');
      } else {
        await createTruck(payload, image);
        notify('تمت إضافة الشاحنة');
      }
      onSaved();
    } catch (error) {
      setServerError(getErrorMessage(error));
      setSubmitting(false);
    }
  };

  return (
    <Dialog open onClose={submitting ? undefined : onClose} maxWidth="sm" fullWidth>
      <Box component="form" noValidate onSubmit={handleSubmit}>
        <DialogTitle sx={{ fontWeight: 600 }}>{isEdit ? 'تعديل الشاحنة' : 'إضافة شاحنة'}</DialogTitle>
        <DialogContent sx={{ display: 'grid', gap: 2.5, pt: '8px !important' }}>
          {serverError && (
            <Alert severity="error" variant="outlined">
              {serverError}
            </Alert>
          )}

          <Box sx={{ display: 'grid', gap: 2.5, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } }}>
            <TextField
              select
              label="نوع الشاحنة"
              name="categoryId"
              value={form.categoryId}
              onChange={handleChange}
              error={Boolean(errors.categoryId)}
              helperText={errors.categoryId}
              fullWidth
            >
              {categoryOptions.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              label="رقم اللوحة"
              name="plateNumber"
              value={form.plateNumber}
              onChange={handleChange}
              error={Boolean(errors.plateNumber)}
              helperText={errors.plateNumber || 'مثال: 10-12345'}
              slotProps={{ htmlInput: { dir: 'ltr' } }}
              fullWidth
            />
            <TextField
              label="الموديل (اختياري)"
              name="model"
              value={form.model}
              onChange={handleChange}
              placeholder="Isuzu NPR"
              fullWidth
            />
            <TextField
              label="الحمولة القصوى (كغ)"
              name="capacityKg"
              type="number"
              value={form.capacityKg}
              onChange={handleChange}
              error={Boolean(errors.capacityKg)}
              helperText={errors.capacityKg}
              slotProps={{ htmlInput: { min: 1, max: 60000, dir: 'ltr' } }}
              fullWidth
            />
          </Box>

          {isEdit && (
            <FormControlLabel
              control={
                <Switch
                  checked={form.isActive}
                  onChange={(event) => setForm((current) => ({ ...current, isActive: event.target.checked }))}
                />
              }
              label="الشاحنة متاحة لتقديم العروض"
            />
          )}

          <ImageUpload
            file={image}
            existingUrl={assetUrl(truck?.image_url)}
            onChange={setImage}
            label="صورة الشاحنة (اختياري)"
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