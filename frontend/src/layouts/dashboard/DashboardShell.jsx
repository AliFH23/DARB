import { Suspense, useState } from 'react';
import { Link as RouterLink, NavLink, Outlet, useNavigate } from 'react-router';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import MenuRoundedIcon from '@mui/icons-material/MenuRounded';
import LogoutOutlinedIcon from '@mui/icons-material/LogoutOutlined';
import Logo from '../../components/brand/Logo';
import ThemeToggle from '../../components/common/ThemeToggle';
import FullPageLoader from '../../components/common/FullPageLoader';
import useAuth from '../../hooks/useAuth';
import { assetUrl } from '../../utils/assets';

const SIDEBAR_WIDTH = 264;

function SidebarContent({ navItems, areaLabel, onNavigate }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', p: 2.5 }}>
      <Box component={RouterLink} to="/" sx={{ display: 'inline-flex', px: 1, py: 1 }}>
        <Logo />
      </Box>

      <Typography variant="overline" color="text.secondary" sx={{ px: 1.5, mt: 4, mb: 1 }}>
        {areaLabel}
      </Typography>

      <Box component="nav" aria-label={areaLabel} sx={{ display: 'grid', gap: 0.5 }}>
        {navItems.map(({ to, label, icon: Icon, end }) => (
          <Button
            key={to}
            component={NavLink}
            to={to}
            end={end}
            onClick={onNavigate}
            startIcon={<Icon fontSize="small" />}
            sx={{
              justifyContent: 'flex-start',
              color: 'text.secondary',
              fontWeight: 500,
              px: 1.5,
              borderRadius: 1,
              '&:hover': { bgcolor: 'action.hover', color: 'text.primary' },
              '&.active': {
                color: 'text.primary',
                bgcolor: 'action.selected',
                boxShadow: (theme) => `inset 2px 0 0 ${theme.palette.secondary.main}`,
              },
            }}
          >
            {label}
          </Button>
        ))}
      </Box>

      <Box sx={{ mt: 'auto', pt: 2, borderTop: 1, borderColor: 'divider', display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <Avatar
          src={assetUrl(user?.avatar_url)}
          sx={{ width: 36, height: 36, bgcolor: 'primary.main', color: 'primary.contrastText', fontSize: '0.9rem' }}
        >
          {user?.full_name?.[0]}
        </Avatar>
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Typography variant="body2" sx={{ fontWeight: 600 }} noWrap>
            {user?.full_name}
          </Typography>
          <Typography variant="caption" color="text.secondary" noWrap sx={{ display: 'block' }}>
            {user?.email}
          </Typography>
        </Box>
        <Tooltip title="تسجيل الخروج">
          <IconButton onClick={handleLogout} aria-label="تسجيل الخروج" size="small">
            <LogoutOutlinedIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      </Box>
    </Box>
  );
}

export default function DashboardShell({ navItems, areaLabel }) {
  const { user } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const firstName = user?.full_name?.split(' ')[0];

  return (
    <Box sx={{ minHeight: '100vh', display: 'grid', gridTemplateColumns: { xs: '1fr', md: `${SIDEBAR_WIDTH}px 1fr` } }}>
      <Box
        component="aside"
        sx={{
          display: { xs: 'none', md: 'block' },
          position: 'sticky',
          top: 0,
          height: '100vh',
          borderRight: 1,
          borderColor: 'divider',
          bgcolor: 'background.paper',
        }}
      >
        <SidebarContent navItems={navItems} areaLabel={areaLabel} />
      </Box>

      <Drawer
        anchor="left"
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        sx={{ display: { md: 'none' } }}
        slotProps={{ paper: { sx: { width: SIDEBAR_WIDTH } } }}
      >
        <SidebarContent navItems={navItems} areaLabel={areaLabel} onNavigate={() => setMobileOpen(false)} />
      </Drawer>

      <Box sx={{ minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        <Box
          component="header"
          sx={{
            position: 'sticky',
            top: 0,
            zIndex: 10,
            height: 64,
            px: { xs: 2, md: 4 },
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            bgcolor: 'background.default',
            borderBottom: 1,
            borderColor: 'divider',
          }}
        >
          <IconButton
            edge="start"
            onClick={() => setMobileOpen(true)}
            aria-label="فتح القائمة"
            sx={{ display: { md: 'none' } }}
          >
            <MenuRoundedIcon />
          </IconButton>
          <Typography variant="body2" color="text.secondary" sx={{ mr: 'auto' }}>
            أهلاً، {firstName}
          </Typography>
          <ThemeToggle />
        </Box>

        <Box component="main" sx={{ flex: 1, px: { xs: 2, md: 4 }, py: { xs: 3, md: 5 }, maxWidth: 1280, width: '100%' }}>
          <Suspense fallback={<FullPageLoader />}>
            <Outlet />
          </Suspense>
        </Box>
      </Box>
    </Box>
  );
}