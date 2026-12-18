export const SHIPMENT_STATUS = {
  pending: { label: 'بانتظار العروض', color: 'warning' },
  accepted: { label: 'مقبولة', color: 'info' },
  in_transit: { label: 'في الطريق', color: 'primary' },
  delivered: { label: 'تم التسليم', color: 'success' },
  cancelled: { label: 'ملغاة', color: 'default' },
};

export const BID_STATUS = {
  pending: { label: 'قيد المراجعة', color: 'warning' },
  accepted: { label: 'مقبول', color: 'success' },
  rejected: { label: 'مرفوض', color: 'default' },
};

export const toOptions = (map) => Object.entries(map).map(([value, { label }]) => ({ value, label }));


export const NEXT_STATUSES = {
  pending: ['cancelled'],
  accepted: ['in_transit', 'cancelled'],
  in_transit: ['delivered'],
  delivered: [],
  cancelled: [],
};