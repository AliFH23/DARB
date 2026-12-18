import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router';
import PublicLayout from './layouts/PublicLayout';
import UserLayout from './layouts/UserLayout';
import AdminLayout from './layouts/AdminLayout';
import ProtectedRoute from './routes/ProtectedRoute';
import GuestRoute from './routes/GuestRoute';
import FullPageLoader from './components/common/FullPageLoader';

const LandingPage = lazy(() => import('./pages/public/LandingPage'));
const AboutPage = lazy(() => import('./pages/public/AboutPage'));
const FleetPage = lazy(() => import('./pages/public/FleetPage'));
const ContactPage = lazy(() => import('./pages/public/ContactPage'));
const LoginPage = lazy(() => import('./pages/auth/LoginPage'));
const RegisterPage = lazy(() => import('./pages/auth/RegisterPage'));
const NotFoundPage = lazy(() => import('./pages/system/NotFoundPage'));
const ForbiddenPage = lazy(() => import('./pages/system/ForbiddenPage'));

const OverviewPage = lazy(() => import('./pages/user/OverviewPage'));
const LoadsPage = lazy(() => import('./pages/user/LoadsPage'));
const ShipmentsPage = lazy(() => import('./pages/user/ShipmentsPage'));
const ShipmentDetailPage = lazy(() => import('./pages/user/ShipmentDetailPage'));
const TrucksPage = lazy(() => import('./pages/user/TrucksPage'));
const ProfilePage = lazy(() => import('./pages/user/ProfilePage'));

const AdminOverviewPage = lazy(() => import('./pages/admin/AdminOverviewPage'));
const UsersPage = lazy(() => import('./pages/admin/UsersPage'));
const CategoriesPage = lazy(() => import('./pages/admin/CategoriesPage'));
const AdminShipmentsPage = lazy(() => import('./pages/admin/AdminShipmentsPage'));
const AdminBidsPage = lazy(() => import('./pages/admin/AdminBidsPage'));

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
          <Route path="app" element={<UserLayout />}>
            <Route index element={<OverviewPage />} />
            <Route path="loads" element={<LoadsPage />} />
            <Route path="shipments" element={<ShipmentsPage />} />
            <Route path="shipments/:id" element={<ShipmentDetailPage />} />
            <Route path="trucks" element={<TrucksPage />} />
            <Route path="profile" element={<ProfilePage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Route>

        <Route element={<ProtectedRoute roles={['admin']} />}>
          <Route path="admin" element={<AdminLayout />}>
            <Route index element={<AdminOverviewPage />} />
            <Route path="users" element={<UsersPage />} />
            <Route path="categories" element={<CategoriesPage />} />
            <Route path="shipments" element={<AdminShipmentsPage />} />
            <Route path="bids" element={<AdminBidsPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Route>
      </Routes>
    </Suspense>
  );
}