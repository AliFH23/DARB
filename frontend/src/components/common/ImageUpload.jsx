import { useEffect, useMemo, useRef, useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import ImageOutlinedIcon from '@mui/icons-material/ImageOutlined';

const MAX_SIZE = 2 * 1024 * 1024;
const TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export default function ImageUpload({ file, existingUrl, onChange, label = 'الصورة', circle = false }) {
  const inputRef = useRef(null);
  const [error, setError] = useState('');

  const preview = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);

  useEffect(
    () => () => {
      if (preview) URL.revokeObjectURL(preview);
    },
    [preview],
  );

  const handleSelect = (event) => {
    const selected = event.target.files?.[0];
    event.target.value = '';
    if (!selected) return;

    if (!TYPES.includes(selected.type)) {
      setError('الصيغ المسموحة: JPG وPNG وWEBP');
      return;
    }

    if (selected.size > MAX_SIZE) {
      setError('حجم الصورة يجب ألا يتجاوز 2 ميغابايت');
      return;
    }

    setError('');
    onChange(selected);
  };

  const src = preview ?? existingUrl;

  return (
    <Box>
      <Typography variant="body2" sx={{ fontWeight: 600, mb: 1 }}>
        {label}
      </Typography>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        <Box
          sx={{
            width: 96,
            height: 96,
            flexShrink: 0,
            borderRadius: circle ? '50%' : 1.5,
            border: 1,
            borderColor: 'divider',
            bgcolor: 'background.paper',
            overflow: 'hidden',
            display: 'grid',
            placeItems: 'center',
          }}
        >
          {src ? (
            <Box component="img" src={src} alt="" sx={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          ) : (
            <ImageOutlinedIcon color="disabled" />
          )}
        </Box>
        <Box>
          <Stack direction="row" spacing={1}>
            <Button variant="outlined" color="inherit" size="small" onClick={() => inputRef.current?.click()}>
              {src ? 'تغيير الصورة' : 'اختيار صورة'}
            </Button>
            {file && (
              <Button size="small" color="inherit" onClick={() => onChange(null)}>
                تراجع
              </Button>
            )}
          </Stack>
          <Typography variant="caption" color={error ? 'error' : 'text.secondary'} sx={{ display: 'block', mt: 1 }}>
            {error || 'JPG أو PNG أو WEBP، حتى 2 ميغابايت'}
          </Typography>
        </Box>
      </Box>
      <input ref={inputRef} type="file" accept={TYPES.join(',')} hidden onChange={handleSelect} />
    </Box>
  );
}