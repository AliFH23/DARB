import { Link as RouterLink } from 'react-router';
import Button from '@mui/material/Button';
import StatusPage from '../../components/common/StatusPage';

export default function NotFoundPage() {
  return (
    <>
      <title>الصفحة غير موجودة — دَرْب</title>
      <StatusPage
        code="404"
        title="هذا الطريق غير موجود."
        description="ربما تغيّر الرابط أو أُزيلت الصفحة. ارجع إلى الصفحة الرئيسية وابدأ من هناك."
        actions={
          <>
            <Button component={RouterLink} to="/" variant="contained">
              العودة للرئيسية
            </Button>
            <Button component={RouterLink} to="/contact" variant="outlined" color="inherit">
              أبلغنا عن رابط معطّل
            </Button>
          </>
        }
      />
    </>
  );
}