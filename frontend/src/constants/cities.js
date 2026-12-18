export const CITIES = [
  { value: 'Amman', label: 'عمّان' },
  { value: 'Zarqa', label: 'الزرقاء' },
  { value: 'Irbid', label: 'إربد' },
  { value: 'Aqaba', label: 'العقبة' },
  { value: 'Mafraq', label: 'المفرق' },
  { value: 'Jerash', label: 'جرش' },
  { value: 'Ajloun', label: 'عجلون' },
  { value: 'Salt', label: 'السلط' },
  { value: 'Madaba', label: 'مادبا' },
  { value: 'Karak', label: 'الكرك' },
  { value: 'Tafilah', label: 'الطفيلة' },
  { value: 'Maan', label: 'معان' },
];

export const cityLabel = (value) => CITIES.find((city) => city.value === value)?.label ?? value;