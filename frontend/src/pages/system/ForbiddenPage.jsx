import { Link as RouterLink } from 'react-router';
import Button from '@mui/material/Button';
import StatusPage from '../../components/common/StatusPage';
import useAuth from '../../hooks/useAuth';
import { getHomePath } from '../../utils/roles';

export default function ForbiddenPage() {
  const { user } = useAuth();

  return (
    <>
      <title>غير مصرّح — دَرْب</title>
      <StatusPage
        code="403"
        title="هذه الصفحة خارج صلاحيات حسابك."
        description="حسابك لا يملك صلاحية الوصول إلى هذه الصفحة. إذا كنت تعتقد أن هذا خطأ، تواصل مع فريق دَرْب."
        actions={
          <>
            <Button component={RouterLink} to={user ? getHomePath(user) : '/'} variant="contained">
              {user ? 'اذهب إلى لوحتك' : 'العودة للرئيسية'}
            </Button>
            <Button component={RouterLink} to="/contact" variant="outlined" color="inherit">
              تواصل معنا
            </Button>
          </>
        }
      />
    </>
  );
}