import { Outlet } from 'react-router';
import Box from '@mui/material/Box';
import PublicNavbar from './public/PublicNavbar';
import PublicFooter from './public/PublicFooter';

export default function PublicLayout() {
  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <PublicNavbar />
      <Box component="main" sx={{ flex: 1 }}>
        <Outlet />
      </Box>
      <PublicFooter />
    </Box>
  );
}