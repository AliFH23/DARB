import { useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { EMAIL_RE } from '../../utils/validation';

const CONTACT_EMAIL = 'hello@darb.jo';

const TOPICS = ['سؤال عن المنصة', 'توثيق حساب ناقل', 'مشكلة في شحنة', 'شراكة'];

const DETAILS = [
  { label: 'البريد الإلكتروني', value: CONTACT_EMAIL, ltr: true },
  { label: 'المكتب', value: 'عمّان، الأردن' },
  { label: 'ساعات العمل', value: 'الأحد – الخميس، 9 صباحاً – 5 مساءً' },
  { label: 'وقت الرد', value: 'خلال يوم عمل واحد' },
];

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', topic: TOPICS[0], message: '' });
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: '' }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const next = {};
    if (!form.name.trim()) next.name = 'أدخل اسمك';
    if (!EMAIL_RE.test(form.email.trim())) next.email = 'أدخل بريداً إلكترونياً صحيحاً';
    if (form.message.trim().length < 10) next.message = 'اكتب رسالتك (10 أحرف على الأقل)';
    setErrors(next);
    if (Object.keys(next).length) return;

    const subject = encodeURIComponent(`[${form.topic}] ${form.name.trim()}`);
    const body = encodeURIComponent(`${form.message.trim()}\n\n— ${form.name.trim()}\n${form.email.trim()}`);
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
    setSent(true);
  };

  return (
    <>
      <title>تواصل معنا — دَرْب</title>

      <Container
        maxWidth="lg"
        sx={{
          py: { xs: 7, md: 12 },
          display: 'grid',
          gap: { xs: 6, md: 10 },
          gridTemplateColumns: { xs: '1fr', md: '0.9fr 1.1fr' },
        }}
      >
        <Box>
          <Typography variant="overline" color="secondary.main">
            تواصل معنا
          </Typography>
          <Typography variant="h1" sx={{ mt: 2 }}>
            اكتب لنا، ونرد خلال يوم عمل.
          </Typography>
          <Typography color="text.secondary" sx={{ mt: 3, maxWidth: 460 }}>
            لأسئلة الحسابات وتوثيق الناقلين ومشاكل الشحنات. إذا كانت شحنتك في الطريق الآن، اذكر
            رقمها في أول سطر.
          </Typography>

          <Box component="dl" sx={{ m: 0, mt: 5 }}>
            {DETAILS.map((detail) => (
              <Box
                key={detail.label}
                sx={{ display: 'grid', gridTemplateColumns: '140px 1fr', py: 2, borderTop: 1, borderColor: 'divider' }}
              >
                <Typography component="dt" variant="body2" color="text.secondary">
                  {detail.label}
                </Typography>
                <Typography component="dd" sx={{ m: 0 }} dir={detail.ltr ? 'ltr' : undefined} align={detail.ltr ? 'right' : undefined}>
                  {detail.value}
                </Typography>
              </Box>
            ))}
          </Box>
        </Box>

        <Box component="form" noValidate onSubmit={handleSubmit} sx={{ display: 'grid', gap: 2.5, alignContent: 'start' }}>
          {sent && (
            <Alert severity="success" variant="outlined">
              فتحنا تطبيق البريد لديك مع رسالتك جاهزة. أرسلها من هناك.
            </Alert>
          )}

          <Box sx={{ display: 'grid', gap: 2.5, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } }}>
            <TextField
              label="الاسم"
              name="name"
              value={form.name}
              onChange={handleChange}
              error={Boolean(errors.name)}
              helperText={errors.name}
              fullWidth
            />
            <TextField
              label="البريد الإلكتروني"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              error={Boolean(errors.email)}
              helperText={errors.email}
              slotProps={{ htmlInput: { dir: 'ltr' } }}
              fullWidth
            />
          </Box>

          <TextField select label="الموضوع" name="topic" value={form.topic} onChange={handleChange} fullWidth>
            {TOPICS.map((topic) => (
              <MenuItem key={topic} value={topic}>
                {topic}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            label="الرسالة"
            name="message"
            value={form.message}
            onChange={handleChange}
            error={Boolean(errors.message)}
            helperText={errors.message}
            multiline
            minRows={6}
            fullWidth
          />

          <Box>
            <Button type="submit" variant="contained" size="large">
              إرسال الرسالة
            </Button>
          </Box>
        </Box>
      </Container>
    </>
  );
}