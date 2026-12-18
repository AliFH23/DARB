import { useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import ImageUpload from '../common/ImageUpload';
import useCategories from '../../hooks/useCategories';
import { CITIES } from '../../constants/cities';
import { getErrorMessage, getFieldErrors } from '../../api/errors';

const INITIAL = {
  title: '',
  description: '',
  cargoWeightKg: '',
  originCity: '',
  destinationCity: '',
  pickupDate: '',
  budget: '',
  categoryId: '',
};

function Section({ title, hint, children }) {
  return (
    <Box
      sx={{
        display: 'grid',
        gap: { xs: 2, md: 6 },
        gridTemplateColumns: { xs: '1fr', md: '220px 1fr' },
        py: 4,
        borderBottom: 1,
        borderColor: 'divider',
      }}
    >
      <Box>
        <Typography variant="h5" component="h2">
          {title}
        </Typography>
        {hint && (
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            {hint}
          </Typography>
        )}
      </Box>
      <Box sx={{ display: 'grid', gap: 2.5, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } }}>{children}</Box>
    </Box>
  );
}

export default function ShipmentForm({ onSubmit }) {
  const { options: categoryOptions } = useCategories();
  const [form, setForm] = useState(INITIAL);
  const [image, setImage] = useState(null);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const today = new Date().toLocaleDateString('en-CA');

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: '' }));
  };

  const validate = () => {
    const next = {};
    const weight = Number(form.cargoWeightKg);
    if (form.title.trim().length < 3) next.title = 'صف البضاعة باختصار (3 أحرف على الأقل)';
    if (!(weight >= 1 && weight <= 60000)) next.cargoWeightKg = 'الوزن بين 1 و60,000 كغ';
    if (!form.originCity) next.originCity = 'اختر مدينة الانطلاق';
    if (!form.destinationCity) next.destinationCity = 'اختر مدينة الوصول';
    if (form.originCity && form.originCity === form.destinationCity) {
      next.destinationCity = 'الوجهة يجب أن تختلف عن الانطلاق';
    }
    if (!form.pickupDate) next.pickupDate = 'حدّد تاريخ التحميل';
    else if (form.pickupDate < today) next.pickupDate = 'التاريخ لا يمكن أن يكون في الماضي';
    if (form.budget && !(Number(form.budget) > 0)) next.budget = 'الميزانية يجب أن تكون أكبر من صفر';
    return next;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setServerError('');
    const next = validate();
    setErrors(next);
    if (Object.keys(next).length) return;

    setSubmitting(true);
    try {
      await onSubmit(
        {
          ...form,
          title: form.title.trim(),
          description: form.description.trim(),
          cargoWeightKg: Number(form.cargoWeightKg),
          budget: form.budget ? Number(form.budget) : '',
        },
        image,
      );
    } catch (error) {
      setServerError(getErrorMessage(error));
      setErrors(getFieldErrors(error));
      setSubmitting(false);
    }
  };

  const field = (name) => ({
    name,
    value: form[name],
    onChange: handleChange,
    error: Boolean(errors[name]),
    helperText: errors[name],
    fullWidth: true,
  });

  return (
    <Box component="form" noValidate onSubmit={handleSubmit}>
      {serverError && (
        <Alert severity="error" variant="outlined" sx={{ mb: 2 }}>
          {serverError}
        </Alert>
      )}

      <Section title="الطريق" hint="من أين تنطلق البضاعة وإلى أين، ومتى تكون جاهزة للتحميل.">
        <TextField select label="مدينة الانطلاق" {...field('originCity')}>
          {CITIES.map((city) => (
            <MenuItem key={city.value} value={city.value}>
              {city.label}
            </MenuItem>
          ))}
        </TextField>
        <TextField select label="مدينة الوصول" {...field('destinationCity')}>
          {CITIES.map((city) => (
            <MenuItem key={city.value} value={city.value}>
              {city.label}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          type="date"
          label="تاريخ التحميل"
          {...field('pickupDate')}
          slotProps={{ inputLabel: { shrink: true }, htmlInput: { min: today } }}
        />
      </Section>

      <Section title="البضاعة" hint="وصف واضح يساعد الناقلين على تقدير السعر.">
        <TextField label="نوع البضاعة" placeholder="مثال: كراتين سمك مجمّد" {...field('title')} />
        <TextField
          label="الوزن (كغ)"
          type="number"
          {...field('cargoWeightKg')}
          slotProps={{ htmlInput: { min: 1, max: 60000, dir: 'ltr' } }}
        />
        <TextField select label="نوع الشاحنة المطلوب (اختياري)" {...field('categoryId')}>
          <MenuItem value="">أي نوع</MenuItem>
          {categoryOptions.map((option) => (
            <MenuItem key={option.value} value={option.value}>
              {option.label}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          label="تفاصيل إضافية (اختياري)"
          multiline
          minRows={3}
          placeholder="طريقة التغليف، شروط التحميل، أي ملاحظة للسائق"
          {...field('description')}
          sx={{ gridColumn: { sm: '1 / -1' } }}
        />
      </Section>

      <Section title="السعر والصورة" hint="الميزانية اختيارية، والعروض تصلك في كل الأحوال.">
        <TextField
          label="الميزانية المقترحة (دينار)"
          type="number"
          {...field('budget')}
          slotProps={{ htmlInput: { min: 1, step: '0.5', dir: 'ltr' } }}
        />
        <ImageUpload file={image} onChange={setImage} label="صورة البضاعة (اختياري)" />
      </Section>

      <Box sx={{ pt: 4, display: 'flex', justifyContent: 'flex-end' }}>
        <Button type="submit" variant="contained" color="secondary" size="large" disabled={submitting}>
          {submitting ? 'جارٍ النشر…' : 'نشر الحمولة'}
        </Button>
      </Box>
    </Box>
  );
}