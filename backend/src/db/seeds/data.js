export const categories = [
  { name: 'Refrigerated', description: 'Temperature-controlled trucks for food and pharmaceuticals', priceFactor: 1.3 },
  { name: 'Flatbed', description: 'Open trucks for steel, construction materials and heavy machinery', priceFactor: 1.15 },
  { name: 'Box Truck', description: 'Enclosed trucks for furniture, electronics and general goods', priceFactor: 1 },
  { name: 'Pickup', description: 'Light trucks for small and urgent deliveries', priceFactor: 0.85 },
];

export const users = [
  { fullName: 'DARB Admin', email: 'admin@darb.jo', phone: '0790000000', city: 'Amman', role: 'admin', isVerified: true },
  { fullName: 'Lina Haddad', email: 'lina@darb.jo', phone: '0791111111', city: 'Amman', role: 'user', isVerified: true },
  { fullName: 'Rami Nasser', email: 'rami@darb.jo', phone: '0792222222', city: 'Zarqa', role: 'user', isVerified: true },
  { fullName: 'Omar Saleh', email: 'omar@darb.jo', phone: '0793333333', city: 'Aqaba', role: 'user', isVerified: true },
  { fullName: 'Sami Khaled', email: 'sami@darb.jo', phone: '0794444444', city: 'Irbid', role: 'user', isVerified: false },
  { fullName: 'Nour Yousef', email: 'nour@darb.jo', phone: '0795555555', city: 'Irbid', role: 'user', isVerified: false, status: 'suspended' },
];

export const trucks = [
  { ownerEmail: 'omar@darb.jo', category: 'Refrigerated', plate: '10-12345', model: 'Isuzu NPR', capacityKg: 8000 },
  { ownerEmail: 'omar@darb.jo', category: 'Flatbed', plate: '10-67890', model: 'Mercedes Actros', capacityKg: 20000 },
  { ownerEmail: 'sami@darb.jo', category: 'Box Truck', plate: '20-11111', model: 'Hyundai Mighty', capacityKg: 5000 },
  { ownerEmail: 'sami@darb.jo', category: 'Pickup', plate: '20-22222', model: 'Toyota Hilux', capacityKg: 1000 },
];

export const shipments = [
  {
    shipperEmail: 'lina@darb.jo', category: 'Refrigerated', status: 'pending',
    title: 'Frozen fish cartons', description: 'Keep below -18°C',
    weightKg: 3000, from: 'Aqaba', to: 'Amman', pickupDate: '2027-01-10', budget: 250,
    bids: [
      { carrierEmail: 'omar@darb.jo', plate: '10-12345', amount: 230, note: 'Can pick up early morning', status: 'pending' },
      { carrierEmail: 'sami@darb.jo', plate: '20-11111', amount: 260, note: 'Available same day', status: 'pending' },
    ],
  },
  {
    shipperEmail: 'rami@darb.jo', category: 'Box Truck', status: 'pending',
    title: 'Office furniture', description: '12 desks and chairs',
    weightKg: 2000, from: 'Amman', to: 'Irbid', pickupDate: '2027-01-12', budget: 120,
    bids: [],
  },
  {
    shipperEmail: 'lina@darb.jo', category: 'Flatbed', status: 'accepted',
    carrierEmail: 'omar@darb.jo', plate: '10-67890', agreedPrice: 400, otp: '4821',
    title: 'Steel pipes', description: '6-meter pipes, strapped',
    weightKg: 15000, from: 'Zarqa', to: 'Aqaba', pickupDate: '2027-01-05', budget: 450,
    bids: [
      { carrierEmail: 'omar@darb.jo', plate: '10-67890', amount: 400, note: 'Flatbed ready', status: 'accepted' },
      { carrierEmail: 'sami@darb.jo', plate: '20-11111', amount: 420, note: null, status: 'rejected' },
    ],
  },
  {
    shipperEmail: 'rami@darb.jo', category: 'Pickup', status: 'in_transit',
    carrierEmail: 'sami@darb.jo', plate: '20-22222', agreedPrice: 60, otp: '1937',
    title: 'Fresh vegetable crates', description: 'Handle with care',
    weightKg: 800, from: 'Irbid', to: 'Amman', pickupDate: '2026-12-20', budget: 70,
    bids: [
      { carrierEmail: 'sami@darb.jo', plate: '20-22222', amount: 60, note: 'On my way back to Amman', status: 'accepted' },
    ],
  },
  {
    shipperEmail: 'lina@darb.jo', category: 'Box Truck', status: 'delivered',
    carrierEmail: 'sami@darb.jo', plate: '20-11111', agreedPrice: 45,
    title: 'Electronics boxes', description: 'Fragile',
    weightKg: 1500, from: 'Amman', to: 'Zarqa', pickupDate: '2026-12-01', budget: 50,
    bids: [
      { carrierEmail: 'sami@darb.jo', plate: '20-11111', amount: 45, note: null, status: 'accepted' },
    ],
  },
  {
    shipperEmail: 'rami@darb.jo', category: 'Pickup', status: 'cancelled',
    title: 'Spare parts', description: null,
    weightKg: 500, from: 'Aqaba', to: 'Irbid', pickupDate: '2026-12-15', budget: null,
    bids: [],
  },
];