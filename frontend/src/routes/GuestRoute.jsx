import { Navigate, Outlet } from 'react-router';
import useAuth from '../hooks/useAuth';
import FullPageLoader from '../components/common/FullPageLoader';
import { getHomePath } from '../utils/roles';

export default function GuestRoute() {
  const { status, user } = useAuth();

  if (status === 'loading') {
    return <FullPageLoader />;
  }

  if (status === 'authenticated') {
    return <Navigate to={getHomePath(user)} replace />;
  }

  return <Outlet />;
}