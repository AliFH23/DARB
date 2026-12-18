import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined';
import PeopleOutlineOutlinedIcon from '@mui/icons-material/PeopleOutlineOutlined';
import CategoryOutlinedIcon from '@mui/icons-material/CategoryOutlined';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import GavelOutlinedIcon from '@mui/icons-material/GavelOutlined';
import DashboardShell from './dashboard/DashboardShell';

const ADMIN_NAV = [
  { to: '/admin', label: 'نظرة عامة', icon: DashboardOutlinedIcon, end: true },
  { to: '/admin/users', label: 'المستخدمون', icon: PeopleOutlineOutlinedIcon },
  { to: '/admin/categories', label: 'أنواع الشاحنات', icon: CategoryOutlinedIcon },
  { to: '/admin/shipments', label: 'كل الشحنات', icon: Inventory2OutlinedIcon },
  { to: '/admin/bids', label: 'العروض', icon: GavelOutlinedIcon },
];

export default function AdminLayout() {
  return <DashboardShell navItems={ADMIN_NAV} areaLabel="لوحة الإدارة" />;
}