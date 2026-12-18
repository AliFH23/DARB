import { useRef, useState } from 'react';
import { Link as RouterLink, useLocation, useNavigate } from 'react-router';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import Link from '@mui/material/Link';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import VisibilityOffOutlinedIcon from '@mui/icons-material/VisibilityOffOutlined';
import AuthShell from '../../components/auth/AuthShell';
import useAuth from '../../hooks/useAuth';
import { getErrorMessage } from '../../api/errors';
import { getHomePath } from '../../utils/roles';
import { EMAIL_RE } from '../../utils/validation';

const DEMO_ACCOUNTS = [
  { label: 'مدير المنصة', email: 'admin@darb.jo', password: 'Admin123!' },
  { label: 'صاحبة بضاعة', email: 'lina@darb.jo', password: 'Password123!' },
  { label: 'ناقل', email: 'omar@darb.jo', password: 'Password123!' },
];

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const emailRef = useRef(null);
  const passwordRef = useRef(null);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: '' }));
  };

  const validate = () => {
    const next = {};
    if (!form.email.trim()) next.email = 'أدخل بريدك الإلكتروني';
    else if (!EMAIL_RE.test(form.email.trim())) next.email = 'صيغة البريد الإلكتروني غير صحيحة';
    if (!form.password) next.password = 'أدخل كلمة المرور';
    return next;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setServerError('');

    const next = validate();
    setErrors(next);

    if (next.email) return emailRef.current?.focus();
    if (next.password) return passwordRef.current?.focus();

    setSubmitting(true);
    try {
      const user = await login({ email: form.email.trim(), password: form.password });
      navigate(location.state?.from?.pathname ?? getHomePath(user), { replace: true });
    } catch (error) {
      setServerError(getErrorMessage(error));
      setSubmitting(false);
    }
  };

  const fillDemo = (account) => {
    setForm({ email: account.email, password: account.password });
    setErrors({});
    setServerError('');
  };

  return (
    <>
      <title>تسجيل الدخول — دَرْب</title>
      <AuthShell
        title="أهلاً بعودتك"
        subtitle="سجّل دخولك لمتابعة حمولاتك وعروضك."
        footer={
          <Typography variant="body2" color="text.secondary">
            ليس لديك حساب؟{' '}
            <Link component={RouterLink} to="/register">
              أنشئ حساباً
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

          <TextField
            label="البريد الإلكتروني"
            name="email"
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={handleChange}
            error={Boolean(errors.email)}
            helperText={errors.email}
            inputRef={emailRef}
            slotProps={{ htmlInput: { dir: 'ltr' } }}
            fullWidth
          />

          <TextField
            label="كلمة المرور"
            name="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            value={form.password}
            onChange={handleChange}
            error={Boolean(errors.password)}
            helperText={errors.password}
            inputRef={passwordRef}
            fullWidth
            slotProps={{
              htmlInput: { dir: 'ltr' },
              input: {
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      edge="end"
                      onClick={() => setShowPassword((value) => !value)}
                      aria-label={showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
                    >
                      {showPassword ? <VisibilityOffOutlinedIcon /> : <VisibilityOutlinedIcon />}
                    </IconButton>
                  </InputAdornment>
                ),
              },
            }}
          />

          <Button type="submit" variant="contained" size="large" disabled={submitting}>
            {submitting ? 'جارٍ تسجيل الدخول…' : 'تسجيل الدخول'}
          </Button>
        </Box>

        <Box sx={{ mt: 4 }}>
          <Typography variant="overline" color="text.secondary">
            حسابات تجريبية
          </Typography>
          <Box sx={{ mt: 1, border: 1, borderColor: 'divider', borderRadius: 1.5 }}>
            {DEMO_ACCOUNTS.map((account) => (
              <Box
                key={account.email}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 2,
                  px: 2,
                  py: 1.5,
                  borderBottom: 1,
                  borderColor: 'divider',
                  '&:last-of-type': { borderBottom: 0 },
                }}
              >
                <Box>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    {account.label}
                  </Typography>
                  <Typography variant="mono" color="text.secondary" sx={{ fontSize: '0.75rem' }} dir="ltr">
                    {account.email}
                  </Typography>
                </Box>
                <Button size="small" onClick={() => fillDemo(account)}>
                  استخدم
                </Button>
              </Box>
            ))}
          </Box>
        </Box>
      </AuthShell>
    </>
  );
}