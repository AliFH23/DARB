import { useCallback } from 'react';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Skeleton from '@mui/material/Skeleton';
import Typography from '@mui/material/Typography';
import api from '../../api/axios';
import useFetch from '../../hooks/useFetch';
import EmptyState from '../../components/common/EmptyState';
import ErrorState from '../../components/common/ErrorState';
import { formatTrucks } from '../../utils/format';

const CATEGORY_DETAILS = {
  Refrigerated: {
    label: 'مبرّدة',
    cargo: 'أغذية مجمّدة ومبرّدة، ألبان، أدوية',
    note: 'وحدة تبريد تحافظ على درجة حرارة ثابتة طوال الرحلة.',
  },
  Flatbed: {
    label: 'مسطّحة',
    cargo: 'حديد، مواد بناء، معدات ثقيلة',
    note: 'تحميل من الجوانب أو بالرافعة، مع تثبيت البضاعة بالأحزمة.',
  },
  'Box Truck': {
    label: 'صندوق مغلق',
    cargo: 'أثاث، إلكترونيات، بضائع عامة',
    note: 'صندوق مغلق يحمي البضاعة من الغبار والمطر.',
  },
  Pickup: {
    label: 'بيك أب',
    cargo: 'طلبيات صغيرة وعاجلة، قطع غيار',
    note: 'سريعة وتصل إلى الأحياء والشوارع الضيقة.',
  },
};

const SERVICES = [
  {
    title: 'شحن بين المدن',
    body: 'حمولات كاملة بين العقبة وعمّان والزرقاء وإربد، بالشاحنة المناسبة لنوع البضاعة.',
  },
  {
    title: 'حمولات العودة',
    body: 'رحلات الاتجاه المعاكس بأسعار أقل، لأن الناقل عائد في كل الأحوال.',
  },
  {
    title: 'تسليم موثّق',
    body: 'رمز من أربعة أرقام يحمله صاحب البضاعة وحده، ويُغلق الشحنة عند الاستلام.',
  },
];

const rowSx = {
  display: 'grid',
  gap: { xs: 1, md: 4 },
  gridTemplateColumns: { xs: '1fr', md: '220px 1fr 1fr 140px' },
  alignItems: 'baseline',
  py: 3,
  borderBottom: 1,
  borderColor: 'divider',
};

function CategoryRows() {
  const fetchCategories = useCallback(
    ({ signal }) => api.get('/categories', { params: { limit: 50 }, signal }),
    [],
  );
  const { data, loading, error, refetch } = useFetch(fetchCategories);

  if (loading && !data) {
    return Array.from({ length: 4 }, (_, index) => (
      <Box key={index} sx={rowSx}>
        <Skeleton width="60%" height={32} />
        <Skeleton />
        <Skeleton />
        <Skeleton width="50%" />
      </Box>
    ));
  }

  if (error) {
    return <ErrorState message={error} onRetry={refetch} />;
  }

  if (!data?.length) {
    return <EmptyState title="لا توجد أنواع شاحنات بعد" description="سيظهر هنا كل نوع يضيفه فريق دَرْب." />;
  }

  return data.map((category) => {
    const details = CATEGORY_DETAILS[category.name];

    return (
      <Box key={category.id} sx={rowSx}>
        <Box>
          <Typography variant="h4" component="h3">
            {details?.label ?? category.name}
          </Typography>
          <Typography variant="mono" color="text.secondary" sx={{ fontSize: '0.75rem' }} dir="ltr">
            {category.name}
          </Typography>
        </Box>
        <Typography>{details?.cargo ?? category.description}</Typography>
        <Typography color="text.secondary">{details?.note ?? '—'}</Typography>
        <Typography variant="body2" color="text.secondary">
          {formatTrucks(category.trucks_count)}
        </Typography>
      </Box>
    );
  });
}

export default function FleetPage() {
  return (
    <>
      <title>الأسطول والخدمات — دَرْب</title>

      <Container maxWidth="lg" sx={{ pt: { xs: 7, md: 12 }, pb: { xs: 6, md: 8 } }}>
        <Typography variant="overline" color="secondary.main">
          الأسطول
        </Typography>
        <Typography variant="h1" sx={{ mt: 2, maxWidth: 760 }}>
          أربعة أنواع شاحنات، لكل بضاعة ما يناسبها.
        </Typography>
        <Typography variant="subtitle1" color="text.secondary" sx={{ mt: 3, maxWidth: 600 }}>
          عند نشر الحمولة تحدّد النوع المطلوب، ولا يُقبل إلا عرض بشاحنة من هذا النوع وبحمولة تكفي.
        </Typography>
      </Container>

      <Container maxWidth="lg" sx={{ pb: { xs: 8, md: 12 } }}>
        <Box
          sx={{
            ...rowSx,
            display: { xs: 'none', md: 'grid' },
            py: 1.5,
            borderTop: 1,
            borderColor: 'divider',
          }}
        >
          {['النوع', 'البضائع المناسبة', 'ملاحظة', 'على المنصة'].map((heading) => (
            <Typography key={heading} variant="overline" color="text.secondary">
              {heading}
            </Typography>
          ))}
        </Box>
        <CategoryRows />
      </Container>

      <Box component="section" sx={{ bgcolor: 'background.paper', borderBlock: 1, borderColor: 'divider' }}>
        <Container maxWidth="lg" sx={{ py: { xs: 8, md: 10 } }}>
          <Typography variant="h2">الخدمات</Typography>
          <Box sx={{ mt: 5, display: 'grid', gap: 5, gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' } }}>
            {SERVICES.map((service) => (
              <Box key={service.title} sx={{ borderTop: 2, borderColor: 'secondary.main', pt: 2 }}>
                <Typography variant="h4" component="h3">
                  {service.title}
                </Typography>
                <Typography color="text.secondary" sx={{ mt: 1 }}>
                  {service.body}
                </Typography>
              </Box>
            ))}
          </Box>
        </Container>
      </Box>
    </>
  );
}