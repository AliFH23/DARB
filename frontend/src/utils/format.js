const numberFormat = new Intl.NumberFormat('en-US');
const moneyFormat = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export const formatKg = (value) => `${numberFormat.format(value)} كغ`;

export const formatJod = (value) => `${moneyFormat.format(value)} د.أ`;

export const pluralAr = (count, { zero, one, two, few, many }) => {
  if (!count) return zero;
  if (count === 1) return one;
  if (count === 2) return two;
  if (count <= 10) return `${count} ${few}`;
  return `${count} ${many}`;
};

export const formatBids = (count) =>
  pluralAr(count, { zero: 'لا عروض بعد', one: 'عرض واحد', two: 'عرضان', few: 'عروض', many: 'عرضًا' });

export const formatTrucks = (count) =>
  pluralAr(count, { zero: 'لا شاحنات بعد', one: 'شاحنة واحدة', two: 'شاحنتان', few: 'شاحنات', many: 'شاحنة' });