import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined';
import ViewListOutlinedIcon from '@mui/icons-material/ViewListOutlined';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import PersonOutlineOutlinedIcon from '@mui/icons-material/PersonOutlineOutlined';
import DashboardShell from './dashboard/DashboardShell';

const USER_NAV = [
  { to: '/app', label: 'نظرة عامة', icon: DashboardOutlinedIcon, end: true },
  { to: '/app/loads', label: 'الحمولات', icon: ViewListOutlinedIcon },
  { to: '/app/shipments', label: 'شحناتي وعروضي', icon: Inventory2OutlinedIcon },
  { to: '/app/trucks', label: 'شاحناتي', icon: LocalShippingOutlinedIcon },
  { to: '/app/profile', label: 'الملف الشخصي', icon: PersonOutlineOutlinedIcon },
];

export default function UserLayout() {
  return <DashboardShell navItems={USER_NAV} areaLabel="لوحة المستخدم" />;
}