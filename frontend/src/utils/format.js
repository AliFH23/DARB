const numberFormat = new Intl.NumberFormat('en-US');
const moneyFormat = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export const formatKg = (value) => `${numberFormat.format(value)} كغ`;

export const formatJod = (value) => `${moneyFormat.format(value)} د.أ`;

export const formatBids = (count) => {
  if (!count) return 'لا عروض بعد';
  if (count === 1) return 'عرض واحد';
  if (count === 2) return 'عرضان';
  if (count <= 10) return `${count} عروض`;
  return `${count} عرضًا`;
};