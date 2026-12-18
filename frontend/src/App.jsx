import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import PublicLayout from './layouts/PublicLayout';
import ProtectedRoute from './routes/ProtectedRoute';
import GuestRoute from './routes/GuestRoute';
import FullPageLoader from './components/common/FullPageLoader';
import useAuth from './hooks/useAuth';

const LandingPage = lazy(() => import('./pages/public/LandingPage'));
const AboutPage = lazy(() => import('./pages/public/AboutPage'));
const FleetPage = lazy(() => import('./pages/public/FleetPage'));
const ContactPage = lazy(() => import('./pages/public/ContactPage'));
const LoginPage = lazy(() => import('./pages/auth/LoginPage'));
const RegisterPage = lazy(() => import('./pages/auth/RegisterPage'));
const NotFoundPage = lazy(() => import('./pages/system/NotFoundPage'));
const ForbiddenPage = lazy(() => import('./pages/system/ForbiddenPage'));

function ComingNext({ title }) {
  const { user, logout } = useAuth();

  return (
    <Box sx={{ p: { xs: 3, md: 6 } }}>
      <Typography variant="h2">{title}</Typography>
      <Typography color="text.secondary" sx={{ mt: 1 }}>
        أهلاً {user.full_name}. هذه اللوحة تُبنى في الخطوة القادمة.
      </Typography>
      <Button variant="outlined" color="inherit" sx={{ mt: 3 }} onClick={logout}>
        تسجيل الخروج
      </Button>
    </Box>
  );
}

export default function App() {
  return (
    <Suspense fallback={<FullPageLoader fullScreen />}>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route index element={<LandingPage />} />
          <Route path="about" element={<AboutPage />} />
          <Route path="fleet" element={<FleetPage />} />
          <Route path="contact" element={<ContactPage />} />

          <Route element={<GuestRoute />}>
            <Route path="login" element={<LoginPage />} />
            <Route path="register" element={<RegisterPage />} />
          </Route>

          <Route path="403" element={<ForbiddenPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>

        <Route element={<ProtectedRoute roles={['user']} />}>
          <Route path="app/*" element={<ComingNext title="لوحة المستخدم" />} />
        </Route>

        <Route element={<ProtectedRoute roles={['admin']} />}>
          <Route path="admin/*" element={<ComingNext title="لوحة الإدارة" />} />
        </Route>
      </Routes>
    </Suspense>
  );
}