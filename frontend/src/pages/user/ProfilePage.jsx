import { useState } from 'react';
import { useNavigate } from 'react-router';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import PageHeader from '../../components/common/PageHeader';
import ImageUpload from '../../components/common/ImageUpload';
import useAuth from '../../hooks/useAuth';
import useNotify from '../../hooks/useNotify';
import { changePassword, updateProfile } from '../../api/users.api';
import { getErrorMessage } from '../../api/errors';
import { CITIES } from '../../constants/cities';
import { assetUrl } from '../../utils/assets';
import { formatDate } from '../../utils/format';
import { PASSWORD_RE, PHONE_RE } from '../../utils/validation';

function Section({ title, description, children }) {
  return (
    <Box
      component="section"
      sx={{
        display: 'grid',
        gap: { xs: 2, md: 6 },
        gridTemplateColumns: { xs: '1fr', md: '240px 1fr' },
        py: 4,
        borderBottom: 1,
        borderColor: 'divider',
      }}
    >
      <Box>
        <Typography variant="h5" component="h2">
          {title}
        </Typography>
        {description && (
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            {description}
          </Typography>
        )}
      </Box>
      <Box sx={{ maxWidth: 560 }}>{children}</Box>
    </Box>
  );
}

function ProfileForm() {
  const { user, updateUser } = useAuth();
  const notify = useNotify();
  const [form, setForm] = useState({ fullName: user.full_name, phone: user.phone ?? '', city: user.city ?? '' });
  const [avatar, setAvatar] = useState(null);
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
    if (form.fullName.trim().length < 3) next.fullName = 'الاسم 3 أحرف على الأقل';
    if (form.phone && !PHONE_RE.test(form.phone.trim())) next.phone = 'رقم أردني يبدأ بـ 07 ومن 10 أرقام';
    setErrors(next);
    if (Object.keys(next).length) return;

    const changes = {
      ...(form.fullName.trim() !== user.full_name && { fullName: form.fullName.trim() }),
      ...(form.phone.trim() !== (user.phone ?? '') && { phone: form.phone.trim() }),
      ...(form.city !== (user.city ?? '') && { city: form.city }),
    };

    if (!Object.keys(changes).length && !avatar) {
      notify('لم تغيّر أي شيء بعد.', 'info');
      return;
    }

    setSubmitting(true);
    setServerError('');
    try {
      const updated = await updateProfile(changes, avatar);
      updateUser(updated);
      setAvatar(null);
      notify('تم حفظ التغييرات');
    } catch (err) {
      setServerError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box component="form" noValidate onSubmit={handleSubmit} sx={{ display: 'grid', gap: 2.5 }}>
      {serverError && (
        <Alert severity="error" variant="outlined">
          {serverError}
        </Alert>
      )}
      <ImageUpload file={avatar} existingUrl={assetUrl(user.avatar_url)} onChange={setAvatar} label="الصورة الشخصية" circle />
      <TextField
        label="الاسم الكامل"
        name="fullName"
        value={form.fullName}
        onChange={handleChange}
        error={Boolean(errors.fullName)}
        helperText={errors.fullName}
        fullWidth
      />
      <Box sx={{ display: 'grid', gap: 2.5, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } }}>
        <TextField
          label="رقم الهاتف"
          name="phone"
          value={form.phone}
          onChange={handleChange}
          error={Boolean(errors.phone)}
          helperText={errors.phone}
          placeholder="07XXXXXXXX"
          slotProps={{ htmlInput: { dir: 'ltr', inputMode: 'numeric' } }}
          fullWidth
        />
        <TextField select label="المدينة" name="city" value={form.city} onChange={handleChange} fullWidth>
          <MenuItem value="">
            <em>بدون</em>
          </MenuItem>
          {CITIES.map((city) => (
            <MenuItem key={city.value} value={city.value}>
              {city.label}
            </MenuItem>
          ))}
        </TextField>
      </Box>
      <Box>
        <Button type="submit" variant="contained" disabled={submitting}>
          {submitting ? 'جارٍ الحفظ…' : 'حفظ التغييرات'}
        </Button>
      </Box>
    </Box>
  );
}

function PasswordForm() {
  const { logout } = useAuth();
  const notify = useNotify();
  const navigate = useNavigate();
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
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
    if (!form.currentPassword) next.currentPassword = 'أدخل كلمة المرور الحالية';
    if (!PASSWORD_RE.test(form.newPassword)) next.newPassword = '8 أحرف على الأقل، وتتضمن حرفاً ورقماً';
    else if (form.newPassword === form.currentPassword) next.newPassword = 'اختر كلمة مرور مختلفة عن الحالية';
    if (form.confirmPassword !== form.newPassword) next.confirmPassword = 'كلمتا المرور غير متطابقتين';
    setErrors(next);
    if (Object.keys(next).length) return;

    setSubmitting(true);
    setServerError('');
    try {
      await changePassword({ currentPassword: form.currentPassword, newPassword: form.newPassword });
      notify('تم تغيير كلمة المرور. سجّل دخولك من جديد.');
      await logout();
      navigate('/login', { replace: true });
    } catch (err) {
      setServerError(getErrorMessage(err));
      setSubmitting(false);
    }
  };

  const field = (name, label, autoComplete) => (
    <TextField
      label={label}
      name={name}
      type="password"
      autoComplete={autoComplete}
      value={form[name]}
      onChange={handleChange}
      error={Boolean(errors[name])}
      helperText={errors[name]}
      slotProps={{ htmlInput: { dir: 'ltr' } }}
      fullWidth
    />
  );

  return (
    <Box component="form" noValidate onSubmit={handleSubmit} sx={{ display: 'grid', gap: 2.5 }}>
      {serverError && (
        <Alert severity="error" variant="outlined">
          {serverError}
        </Alert>
      )}
      {field('currentPassword', 'كلمة المرور الحالية', 'current-password')}
      {field('newPassword', 'كلمة المرور الجديدة', 'new-password')}
      {field('confirmPassword', 'تأكيد كلمة المرور الجديدة', 'new-password')}
      <Box>
        <Button type="submit" variant="outlined" color="inherit" disabled={submitting}>
          {submitting ? 'جارٍ التغيير…' : 'تغيير كلمة المرور'}
        </Button>
      </Box>
    </Box>
  );
}

export default function ProfilePage() {
  const { user } = useAuth();

  return (
    <>
      <title>الملف الشخصي — دَرْب</title>
      <PageHeader eyebrow="الحساب" title="الملف الشخصي" />

      <Section title="الحساب" description="بيانات لا يمكن تعديلها من هنا.">
        <Box component="dl" sx={{ m: 0, display: 'grid', gap: 1.5 }}>
          <Box sx={{ display: 'flex', gap: 2 }}>
            <Typography component="dt" color="text.secondary" sx={{ minWidth: 120 }}>
              البريد الإلكتروني
            </Typography>
            <Typography component="dd" sx={{ m: 0 }} dir="ltr">
              {user.email}
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', gap: 2 }}>
            <Typography component="dt" color="text.secondary" sx={{ minWidth: 120 }}>
              عضو منذ
            </Typography>
            <Typography component="dd" sx={{ m: 0 }}>
              {formatDate(user.created_at)}
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
            <Typography component="dt" color="text.secondary" sx={{ minWidth: 120 }}>
              التوثيق
            </Typography>
            <Box component="dd" sx={{ m: 0 }}>
              <Chip
                size="small"
                variant="outlined"
                color={user.is_verified ? 'success' : 'default'}
                label={user.is_verified ? 'حساب موثّق' : 'غير موثّق بعد'}
              />
            </Box>
          </Box>
        </Box>
      </Section>

      <Section title="البيانات الشخصية" description="تظهر لصاحب الشحنة أو الناقل عند إسناد رحلة بينكما.">
        <ProfileForm />
      </Section>

      <Section title="كلمة المرور" description="بعد التغيير، يتم تسجيل خروجك من كل الأجهزة.">
        <PasswordForm />
      </Section>
    </>
  );
}