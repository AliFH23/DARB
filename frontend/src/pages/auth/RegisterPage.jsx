import { useRef, useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Link from '@mui/material/Link';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import AuthShell from '../../components/auth/AuthShell';
import useAuth from '../../hooks/useAuth';
import { getErrorMessage, getFieldErrors } from '../../api/errors';
import { getHomePath } from '../../utils/roles';
import { EMAIL_RE, PASSWORD_RE, PHONE_RE } from '../../utils/validation';
import { CITIES } from '../../constants/cities';

const INITIAL_FORM = { fullName: '', email: '', phone: '', city: '', password: '', confirmPassword: '' };
const FIELD_ORDER = ['fullName', 'email', 'phone', 'password', 'confirmPassword'];

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const refs = {
    fullName: useRef(null),
    email: useRef(null),
    phone: useRef(null),
    password: useRef(null),
    confirmPassword: useRef(null),
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: '' }));
  };

  const validate = () => {
    const next = {};
    if (form.fullName.trim().length < 3) next.fullName = 'أدخل اسمك الكامل (3 أحرف على الأقل)';
    if (!EMAIL_RE.test(form.email.trim())) next.email = 'أدخل بريداً إلكترونياً صحيحاً';
    if (form.phone && !PHONE_RE.test(form.phone.trim())) next.phone = 'رقم أردني يبدأ بـ 07 ومن 10 أرقام';
    if (!PASSWORD_RE.test(form.password)) next.password = '8 أحرف على الأقل، وتتضمن حرفاً ورقماً';
    if (form.confirmPassword !== form.password) next.confirmPassword = 'كلمتا المرور غير متطابقتين';
    return next;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setServerError('');

    const next = validate();
    setErrors(next);

    const firstInvalid = FIELD_ORDER.find((field) => next[field]);
    if (firstInvalid) {
      refs[firstInvalid].current?.focus();
      return;
    }

    const payload = {
      fullName: form.fullName.trim(),
      email: form.email.trim(),
      password: form.password,
      ...(form.phone.trim() && { phone: form.phone.trim() }),
      ...(form.city && { city: form.city }),
    };

    setSubmitting(true);
    try {
      const user = await register(payload);
      navigate(getHomePath(user), { replace: true });
    } catch (error) {
      setServerError(getErrorMessage(error));
      setErrors(getFieldErrors(error));
      setSubmitting(false);
    }
  };

  const fieldProps = (name) => ({
    name,
    value: form[name],
    onChange: handleChange,
    error: Boolean(errors[name]),
    helperText: errors[name],
    inputRef: refs[name],
    fullWidth: true,
  });

  return (
    <>
      <title>إنشاء حساب — دَرْب</title>
      <AuthShell
        title="أنشئ حسابك"
        subtitle="حساب واحد لنشر الحمولات وتقديم العروض على الخطوط التي تعمل عليها."
        footer={
          <Typography variant="body2" color="text.secondary">
            لديك حساب؟{' '}
            <Link component={RouterLink} to="/login">
              سجّل دخولك
            </Link>
          </Typography>
        }
      >
        <Box component="form" noValidate onSubmit={handleSubmit} sx={{ display: 'grid', gap: 2.5 }}>
          {serverError && (
            <Alert severity="error" variant="outlined">
              {serverError}
            </Alert>
          )}

          <TextField label="الاسم الكامل" autoComplete="name" {...fieldProps('fullName')} />

          <TextField
            label="البريد الإلكتروني"
            type="email"
            autoComplete="email"
            slotProps={{ htmlInput: { dir: 'ltr' } }}
            {...fieldProps('email')}
          />

          <Box sx={{ display: 'grid', gap: 2.5, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } }}>
            <TextField
              label="رقم الهاتف (اختياري)"
              type="tel"
              autoComplete="tel"
              placeholder="07XXXXXXXX"
              slotProps={{ htmlInput: { dir: 'ltr', inputMode: 'numeric' } }}
              {...fieldProps('phone')}
            />
            <TextField
              select
              label="المدينة (اختياري)"
              name="city"
              value={form.city}
              onChange={handleChange}
              fullWidth
            >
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

          <TextField
            label="كلمة المرور"
            type="password"
            autoComplete="new-password"
            slotProps={{ htmlInput: { dir: 'ltr' } }}
            {...fieldProps('password')}
            helperText={errors.password || '8 أحرف على الأقل، وتتضمن حرفاً ورقماً'}
          />

          <TextField
            label="تأكيد كلمة المرور"
            type="password"
            autoComplete="new-password"
            slotProps={{ htmlInput: { dir: 'ltr' } }}
            {...fieldProps('confirmPassword')}
          />

          <Button type="submit" variant="contained" size="large" disabled={submitting}>
            {submitting ? 'جارٍ إنشاء الحساب…' : 'إنشاء الحساب'}
          </Button>
        </Box>
      </AuthShell>
    </>
  );
}