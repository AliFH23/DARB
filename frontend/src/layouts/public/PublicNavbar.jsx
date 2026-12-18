import { useState } from 'react';
import { Link as RouterLink, NavLink } from 'react-router';
import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Divider from '@mui/material/Divider';
import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import Toolbar from '@mui/material/Toolbar';
import MenuRoundedIcon from '@mui/icons-material/MenuRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import Logo from '../../components/brand/Logo';
import ThemeToggle from '../../components/common/ThemeToggle';

const NAV_LINKS = [
  { to: '/fleet', label: 'الأسطول والخدمات' },
  { to: '/about', label: 'من نحن' },
  { to: '/contact', label: 'تواصل معنا' },
];

const navLinkSx = {
  position: 'relative',
  color: 'text.secondary',
  fontWeight: 500,
  '&:hover': { color: 'text.primary', bgcolor: 'transparent' },
  '&.active': { color: 'text.primary' },
  '&.active::after': {
    content: '""',
    position: 'absolute',
    left: 18,
    right: 18,
    bottom: 4,
    height: 2,
    bgcolor: 'secondary.main',
  },
};

export default function PublicNavbar() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <AppBar position="sticky" sx={{ bgcolor: 'background.default', borderBottom: 1, borderColor: 'divider' }}>
      <Container maxWidth="lg">
        <Toolbar disableGutters sx={{ minHeight: { xs: 64, md: 72 }, gap: 1 }}>
          <Box component={RouterLink} to="/" aria-label="الصفحة الرئيسية لدَرْب" sx={{ display: 'inline-flex', mr: 'auto' }}>
            <Logo />
          </Box>

          <Box component="nav" aria-label="القائمة الرئيسية" sx={{ display: { xs: 'none', md: 'flex' }, mr: 2 }}>
            {NAV_LINKS.map((link) => (
              <Button key={link.to} component={NavLink} to={link.to} sx={navLinkSx}>
                {link.label}
              </Button>
            ))}
          </Box>

          <ThemeToggle />

          <Button component={RouterLink} to="/login" color="inherit" sx={{ display: { xs: 'none', sm: 'inline-flex' } }}>
            تسجيل الدخول
          </Button>
          <Button
            component={RouterLink}
            to="/register"
            variant="contained"
            color="secondary"
            sx={{ display: { xs: 'none', sm: 'inline-flex' } }}
          >
            انشر حمولة
          </Button>

          <IconButton edge="end" aria-label="فتح القائمة" onClick={() => setOpen(true)} sx={{ display: { md: 'none' } }}>
            <MenuRoundedIcon />
          </IconButton>
        </Toolbar>
      </Container>

      <Drawer anchor="right" open={open} onClose={close}>
        <Box sx={{ width: 288, p: 3, display: 'flex', flexDirection: 'column', gap: 1, height: '100%' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
            <Logo size={28} />
            <IconButton aria-label="إغلاق القائمة" onClick={close}>
              <CloseRoundedIcon />
            </IconButton>
          </Box>

          {NAV_LINKS.map((link) => (
            <Button
              key={link.to}
              component={NavLink}
              to={link.to}
              onClick={close}
              sx={{ ...navLinkSx, justifyContent: 'flex-start', '&.active::after': { display: 'none' } }}
            >
              {link.label}
            </Button>
          ))}

          <Divider sx={{ my: 2 }} />

          <Button component={RouterLink} to="/login" variant="outlined" color="inherit" onClick={close}>
            تسجيل الدخول
          </Button>
          <Button component={RouterLink} to="/register" variant="contained" color="secondary" onClick={close}>
            انشر حمولة
          </Button>
        </Box>
      </Drawer>
    </AppBar>
  );
}