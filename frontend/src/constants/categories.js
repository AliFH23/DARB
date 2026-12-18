const CATEGORY_LABELS = {
  Refrigerated: 'مبرّدة',
  Flatbed: 'مسطّحة',
  'Box Truck': 'صندوق مغلق',
  Pickup: 'بيك أب',
};

export const categoryLabel = (name) => (name ? CATEGORY_LABELS[name] ?? name : '—');