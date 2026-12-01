import {
  Booking,
  InventoryItem,
  MeasurementProfile,
  Order,
  ProductionJob,
  StaffMember,
} from '../models/models';

export const isoDay = (offset: number): string => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export const AREAS = [
  'Gulshan', 'Banani', 'Baridhara', 'Badda', 'Mohakhali', 'Dhanmondi', 'Mohammadpur', 'Lalmatia',
  'Uttara', 'Mirpur', 'Pallabi', 'Bashundhara R/A', 'Kuril', 'Khilgaon', 'Motijheel', 'Old Dhaka',
];

export const SLOTS = ['10:00 – 11:30', '12:00 – 13:30', '14:30 – 16:00', '16:30 – 18:00'];

// ── Staff ────────────────────────────────────────────────────
export const STAFF: StaffMember[] = [
  { id: 'S-01', name: 'Rima Akter', gender: 'Female', verified: true, verifiedOn: '2026-03-04', areas: ['Gulshan', 'Banani', 'Baridhara', 'Badda', 'Mohakhali'], rating: 4.9, visits: 312, onTime: 98, phoneMasked: '+880 17•• ••• 421', status: 'Active' },
  { id: 'S-02', name: 'Sharmin Sultana', gender: 'Female', verified: true, verifiedOn: '2026-03-04', areas: ['Dhanmondi', 'Mohammadpur', 'Lalmatia', 'Old Dhaka'], rating: 4.8, visits: 287, onTime: 96, phoneMasked: '+880 18•• ••• 082', status: 'Active' },
  { id: 'S-03', name: 'Tania Rahman', gender: 'Female', verified: true, verifiedOn: '2026-05-19', areas: ['Uttara', 'Mirpur', 'Pallabi'], rating: 4.8, visits: 201, onTime: 97, phoneMasked: '+880 19•• ••• 337', status: 'Active' },
  { id: 'S-04', name: 'Nasrin Jahan', gender: 'Female', verified: true, verifiedOn: '2026-05-19', areas: ['Mirpur', 'Pallabi', 'Uttara', 'Mohammadpur'], rating: 4.7, visits: 174, onTime: 94, phoneMasked: '+880 16•• ••• 910', status: 'Active' },
  { id: 'S-05', name: 'Mitu Begum', gender: 'Female', verified: true, verifiedOn: '2026-07-02', areas: ['Bashundhara R/A', 'Kuril', 'Badda', 'Khilgaon'], rating: 4.9, visits: 143, onTime: 99, phoneMasked: '+880 17•• ••• 655', status: 'Active' },
  { id: 'S-06', name: 'Shila Khatun', gender: 'Female', verified: true, verifiedOn: '2026-08-11', areas: ['Motijheel', 'Khilgaon', 'Old Dhaka', 'Dhanmondi'], rating: 4.6, visits: 96, onTime: 93, phoneMasked: '+880 15•• ••• 204', status: 'On leave' },
  { id: 'S-07', name: 'Farzana Yeasmin', gender: 'Female', verified: false, areas: ['Gulshan', 'Banani'], rating: 0, visits: 0, onTime: 0, phoneMasked: '+880 13•• ••• 778', status: 'Pending verification' },
];

// ── Seed bookings (dates relative to today so slots are always upcoming) ──
const bk = (n: number, name: string, area: string, day: number, slot: number, staff: string | null, status: Booking['status'], svc = 'Home Measurement', cat = 'Kurti', charge = 500): Booking => ({
  id: `DF-BK-${isoDay(day).replace(/-/g, '')}-${String(1000 + n)}`,
  customerName: name, customerId: `DF-C-${String(200 + n).padStart(5, '0')}`, phone: `+880 17${String(10000000 + n * 13711).slice(0, 8)}`, email: `${name.split(' ')[0].toLowerCase()}@example.com`,
  address: `House ${10 + n}, Road ${n + 2}, ${area}`, area, service: svc, category: cat, designMode: 'Existing design', date: isoDay(day), slot: ['10:00 – 11:30', '12:00 – 13:30', '14:30 – 16:00', '16:30 – 18:00'][slot],
  staffId: staff, status, charge, payment: charge ? 'bKash' : '—', paid: status !== 'Requested' && charge > 0, createdAt: isoDay(-2),
});
export const SEED_BOOKINGS: Booking[] = [
  bk(1, 'Nusrat Jahan', 'Gulshan', 0, 1, 'S-01', 'Accepted', 'Home Measurement', 'Kurti'),
  bk(2, 'Farhana Akter', 'Uttara', 0, 2, 'S-03', 'Confirmed', 'Home Measurement', 'Three Piece'),
  bk(3, 'Tasnim Rahman', 'Dhanmondi', 0, 3, 'S-02', 'Assigned', 'Home Measurement', 'Dress'),
  bk(4, 'Mahira Hossain', 'Mirpur', 1, 0, 'S-04', 'Assigned', 'Home Measurement', 'Three Piece'),
  bk(5, 'Ishrat Zahan', 'Bashundhara R/A', 1, 1, 'S-05', 'Confirmed', 'Home Measurement', 'Kurti'),
  bk(6, 'Rubaiya Sultana', 'Banani', 1, 2, 'S-01', 'Confirmed', 'Home Measurement', 'Dress'),
  bk(7, 'Tahmina Begum', 'Mohammadpur', 2, 0, 'S-02', 'Assigned', 'Home Measurement', 'Three Piece'),
  bk(8, 'Sumaiya Islam', 'Gulshan', 2, 1, 'S-01', 'Assigned', 'Home Measurement', 'Dress'),
  bk(9, 'Lamia Chowdhury', 'Badda', 3, 3, null, 'Requested', 'Home Measurement', 'Kurti'),
  bk(10, 'Anika Tabassum', 'Uttara', 3, 0, null, 'Requested', 'Home Measurement', 'Three Piece'),
  bk(11, 'Priya Das', 'Khilgaon', 4, 2, null, 'Requested', 'Home Measurement', 'Other custom outfit'),
  bk(12, 'Sabrina Haque', 'Dhanmondi', -1, 1, 'S-02', 'Completed', 'Home Measurement', 'Dress'),
  bk(13, 'Mehnaz Chowdhury', 'Gulshan', -1, 2, 'S-01', 'Measurement submitted', 'Home Measurement', 'Three Piece'),
  bk(14, 'Nabila Ferdous', 'Kuril', -2, 0, 'S-05', 'Completed', 'Home Measurement', 'Kurti'),
];

// ── Measurement templates (configurable) ─────────────────────
export interface MeasureField {
  key: string;
  label: string;
}
export interface MeasureGroup {
  id: string;
  title: string;
  fields: MeasureField[];
}
export const MEASURE_GROUPS: MeasureGroup[] = [
  {
    id: 'upper',
    title: 'Upper body',
    fields: [
      { key: 'shoulder', label: 'Shoulder' },
      { key: 'bust', label: 'Bust' },
      { key: 'underBust', label: 'Under bust' },
      { key: 'waist', label: 'Waist' },
      { key: 'hip', label: 'Hip' },
      { key: 'armhole', label: 'Armhole' },
      { key: 'sleeveLength', label: 'Sleeve length' },
      { key: 'sleeveOpening', label: 'Sleeve opening' },
      { key: 'neckWidth', label: 'Neck width' },
      { key: 'frontNeck', label: 'Front neck depth' },
      { key: 'backNeck', label: 'Back neck depth' },
    ],
  },
  {
    id: 'lower',
    title: 'Lower body',
    fields: [
      { key: 'lWaist', label: 'Waist' },
      { key: 'lHip', label: 'Hip' },
      { key: 'thigh', label: 'Thigh' },
      { key: 'knee', label: 'Knee' },
      { key: 'ankle', label: 'Ankle' },
      { key: 'trouserLength', label: 'Trouser length' },
      { key: 'inseam', label: 'Inseam' },
      { key: 'bottomOpening', label: 'Bottom opening' },
    ],
  },
  {
    id: 'dress',
    title: 'Dress',
    fields: [
      { key: 'fullLength', label: 'Full length' },
      { key: 'dChest', label: 'Chest' },
      { key: 'dWaist', label: 'Waist' },
      { key: 'dHip', label: 'Hip' },
      { key: 'dShoulder', label: 'Shoulder' },
      { key: 'dSleeve', label: 'Sleeve' },
      { key: 'dNeck', label: 'Neck' },
    ],
  },
];
export const GARMENT_TEMPLATES: Array<{ id: string; name: string; groups: string[] }> = [
  { id: 'three-piece', name: 'Three Piece', groups: ['upper', 'lower'] },
  { id: 'kurti', name: 'Kurti', groups: ['upper'] },
  { id: 'dress', name: 'Dress / Gown', groups: ['dress', 'upper'] },
];

export const MEASUREMENTS: MeasurementProfile[] = [
  {
    id: 'M-00418', name: 'Regular Fit', date: '2026-11-12', fit: 'Regular', unit: 'in', staff: 'Rima Akter', status: 'Approved',
    values: { shoulder: 14.5, bust: 35, underBust: 31, waist: 29.5, hip: 38, armhole: 17, sleeveLength: 22, sleeveOpening: 9.5, neckWidth: 7, frontNeck: 6.5, backNeck: 3.5, lWaist: 29.5, lHip: 38, thigh: 22, knee: 15, ankle: 9.5, trouserLength: 38, inseam: 28, bottomOpening: 10, fullLength: 44, dChest: 35, dWaist: 29.5, dHip: 38, dShoulder: 14.5, dSleeve: 22, dNeck: 14 },
    preferences: { length: 'Knee length', sleeve: 'Three-quarter', notes: 'Prefers a little extra room at the hip.' },
    history: [
      { version: 3, date: '2026-11-12', by: 'Rima Akter', note: 'Re-measured after fit feedback (waist +0.5 in).' },
      { version: 2, date: '2026-08-03', by: 'Sharmin Sultana', note: 'Updated bust and hip.' },
      { version: 1, date: '2026-04-21', by: 'Outlet — Jamuna Future Park', note: 'First measurement.' },
    ],
  },
  {
    id: 'M-00431', name: 'Loose Fit', date: '2026-09-02', fit: 'Loose', unit: 'in', staff: 'Rima Akter', status: 'Approved',
    values: { shoulder: 15, bust: 38, underBust: 34, waist: 33, hip: 41, armhole: 18, sleeveLength: 22, sleeveOpening: 10.5, neckWidth: 7.2, frontNeck: 7, backNeck: 4, lWaist: 33, lHip: 41, thigh: 24, knee: 16, ankle: 10, trouserLength: 38, inseam: 28, bottomOpening: 11, fullLength: 46, dChest: 38, dWaist: 33, dHip: 41, dShoulder: 15, dSleeve: 22, dNeck: 14.5 },
    preferences: { length: 'Mid-calf', sleeve: 'Full sleeve', notes: 'Summer kurti and relaxed co-ord sets.' },
    history: [{ version: 1, date: '2026-09-02', by: 'Rima Akter', note: 'Created during home visit.' }],
  },
  {
    id: 'M-00457', name: 'Special Occasion Fit', date: '2026-11-26', fit: 'Slim', unit: 'in', staff: 'Mitu Begum', status: 'Pending customer approval',
    values: { shoulder: 14.5, bust: 34.5, underBust: 30.5, waist: 28.5, hip: 37, armhole: 16.5, sleeveLength: 22, sleeveOpening: 9, neckWidth: 7, frontNeck: 7.5, backNeck: 5, lWaist: 28.5, lHip: 37, thigh: 21.5, knee: 14.5, ankle: 9, trouserLength: 38, inseam: 28, bottomOpening: 9.5, fullLength: 54, dChest: 34.5, dWaist: 28.5, dHip: 37, dShoulder: 14.5, dSleeve: 22, dNeck: 13.5 },
    preferences: { length: 'Floor length', sleeve: 'Short', notes: 'For wedding-season gowns. Fitted bodice.' },
    history: [{ version: 1, date: '2026-11-26', by: 'Mitu Begum', note: 'Submitted by staff — awaiting your approval.' }],
  },
];

// ── Orders ───────────────────────────────────────────────────
export const READY_FLOW = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered'];
export const CUSTOM_FLOW = ['Order Confirmed', 'Measurement', 'Design Approval', 'Production', 'Quality Check', 'Packaging', 'Delivery'];

const o = (id: string, type: Order['type'], customer: string, placed: number, lines: Order['lines'], paid: number, pay: string, step: number, eta: number, channel: Order['channel'] = 'Online', area = 'Dhaka', rider?: string): Order => ({
  id, type, customer, placedOn: isoDay(placed), lines, total: lines.reduce((s, l) => s + l.price * l.qty, 0), paid, payment: pay, stepIndex: step, eta: isoDay(eta), channel, area, rider,
});
export const ORDERS: Order[] = [
  o('DF-O-24118', 'Custom', 'Nusrat Jahan', -9, [{ name: 'Custom kurti set — Nilima Yoke', qty: 1, price: 5400, art: { kind: 'kurti', color: '#b98787', variant: 1, accent: '#d6be9c', bg: '#ece3d5' }, designId: 'DF-D-1001' }], 2700, 'bKash (50% advance)', 3, 6),
  o('DF-O-24122', 'Ready-made', 'Nusrat Jahan', -3, [{ name: 'Meher Embroidered Cotton Three Piece', sku: 'DF-TP-2407', qty: 1, price: 4850, size: 'M', color: 'Ivory', art: { kind: 'threepiece', color: '#efe5d4', variant: 2, pattern: 'floral', accent: '#d6be9c', bg: '#e5d8c3' } }, { name: 'Mishti Rose Cotton Kurti', sku: 'DF-KU-2442', qty: 1, price: 1850, size: 'M', color: 'Muted Rose', art: { kind: 'kurti', color: '#b98787', variant: 0, accent: '#d6be9c', bg: '#e8d9d3' } }], 6700, 'bKash', 3, 1, 'Online', 'Gulshan', 'Rafiq (Delivery)'),
  o('DF-O-24019', 'Ready-made', 'Nusrat Jahan', -41, [{ name: 'Selene Midi Dress', sku: 'DF-DR-2478', qty: 1, price: 4250, size: 'M', color: 'Midnight', art: { kind: 'dress', color: '#3c4a5c', variant: 2, accent: '#d6be9c', bg: '#ece3d5' } }], 4250, 'Cash on delivery', 4, -37),
  o('DF-O-23877', 'Custom', 'Nusrat Jahan', -88, [{ name: 'Custom three piece — Rajanigandha', qty: 1, price: 9200, art: { kind: 'threepiece', color: '#efe5d4', variant: 1, pattern: 'jacquard', accent: '#b98787', bg: '#ece3d5' }, designId: 'DF-D-1005' }], 9200, 'Card', 6, -66),
  o('DF-O-24131', 'Ready-made', 'Farhana Akter', -1, [{ name: 'Noor Jacquard Three Piece', qty: 1, price: 6450, size: 'S', color: 'Champagne', art: { kind: 'threepiece', color: '#d6be9c', variant: 1, pattern: 'jacquard', accent: '#b98787', bg: '#ece3d5' } }], 0, 'Cash on delivery', 1, 3, 'Online', 'Uttara'),
  o('DF-O-24130', 'Custom', 'Tasnim Rahman', -2, [{ name: 'Custom gown — Aparajita', qty: 1, price: 23500, art: { kind: 'gown', color: '#7a2f3a', variant: 1, pattern: 'jacquard', accent: '#d6be9c', bg: '#e8d9d3' }, designId: 'DF-D-1013' }], 11750, 'Bank transfer (50%)', 1, 20, 'Outlet', 'Dhanmondi'),
  o('DF-O-24127', 'Ready-made', 'Sadia Karim', -2, [{ name: 'Eid Festive Georgette Kurti', sku: 'DF-KU-2547', qty: 2, price: 3850, size: 'L', color: 'Muted Rose', art: { kind: 'kurti', color: '#b98787', variant: 3, pattern: 'floral', accent: '#d6be9c', bg: '#e8d9d3' } }], 7700, 'Nagad', 2, 2, 'Online', 'Mirpur'),
  o('DF-O-24125', 'Custom', 'Mahira Hossain', -4, [{ name: 'Custom three piece — Golap Festive', qty: 1, price: 9800, art: { kind: 'threepiece', color: '#b98787', variant: 3, pattern: 'dots', accent: '#d6be9c', bg: '#e5d8c3' }, designId: 'DF-D-1007' }], 4900, 'bKash (50%)', 2, 12),
  o('DF-O-24119', 'Custom', 'Ishrat Zahan', -8, [{ name: 'Custom dress — Moyna Wrap', qty: 1, price: 5900, art: { kind: 'dress', color: '#2f2c2a', variant: 2, accent: '#d6be9c', bg: '#ddd5c9' }, designId: 'DF-D-1009' }], 5900, 'Card', 4, 5),
  o('DF-O-24112', 'Ready-made', 'Rubaiya Sultana', -10, [{ name: 'Aurora Evening Dress', sku: 'DF-DR-2491', qty: 1, price: 8950, size: 'S', color: 'Charcoal', art: { kind: 'dress', color: '#2f2c2a', variant: 4, accent: '#d6be9c', bg: '#ddd5c9' } }], 8950, 'Card', 4, -7, 'Online', 'Banani'),
  o('DF-O-24108', 'Custom', 'Tahmina Begum', -12, [{ name: 'Custom kurti — Shefali Chikan', qty: 2, price: 3900, art: { kind: 'kurti', color: '#efe5d4', variant: 3, pattern: 'jacquard', accent: '#d6be9c', bg: '#e5d8c3' }, designId: 'DF-D-1002' }], 7800, 'Card', 5, 2),
  o('DF-O-24099', 'Ready-made', 'Sumaiya Islam', -14, [{ name: 'Mira A-line Dress', sku: 'DF-DR-2511', qty: 1, price: 3450, size: 'M', color: 'Blush', art: { kind: 'dress', color: '#d9b3ad', variant: 5, pattern: 'dots', accent: '#d6be9c', bg: '#ece3d5' } }], 3450, 'bKash', 4, -11, 'Outlet'),
];

// ── Production (factory) ─────────────────────────────────────
export const PRODUCTION_STAGES = ['New Order', 'Design Approved', 'Measurement Verified', 'Fabric Allocated', 'Cutting', 'Stitching', 'Finishing', 'Quality Check', 'Packaging', 'Ready for Delivery'];
export const QC_ITEMS = ['Measurement accuracy', 'Fabric quality', 'Stitching quality', 'Design accuracy', 'Finishing', 'Cleanliness', 'Packaging'];

const qc = (n: number) => QC_ITEMS.map((label, i) => ({ label, ok: i < n }));
const job = (n: number, orderId: string, title: string, tailor: string, stage: number, due: number, cost: number, mats: ProductionJob['materials'], art: ProductionJob['art'], designId: string, qcN = 0, rush = false, cust = 231): ProductionJob => ({
  id: `PR-${5000 + n}`, orderId, customerId: `DF-C-${String(cust).padStart(5, '0')}`, designId, measurementId: `M-${String(400 + n * 3).padStart(5, '0')}`, title, tailor, manager: 'Md. Harun-or-Rashid', stage, due: isoDay(due), cost,
  materials: mats, qc: qc(qcN), qcApproved: stage >= 8, art, priority: rush ? 'Rush' : 'Normal', consumed: stage >= 4,
});
export const JOBS: ProductionJob[] = [
  job(1, 'DF-O-24118', 'Custom kurti set — Nilima Yoke', 'Salma Begum', 5, 4, 3150, [{ item: 'Cotton lawn — Rose', qty: 4.5, unit: 'm' }, { item: 'Buttons — pearl', qty: 8, unit: 'pcs' }, { item: 'Thread — rose', qty: 1, unit: 'cone' }], { kind: 'kurti', color: '#b98787', variant: 1, accent: '#d6be9c', bg: '#ece3d5' }, 'DF-D-1001', 0),
  job(2, 'DF-O-24130', 'Custom gown — Aparajita', 'Kamal Uddin', 1, 18, 14800, [{ item: 'Silk katan — Burgundy', qty: 7, unit: 'm' }, { item: 'Zari trim', qty: 6, unit: 'm' }, { item: 'Lining satin', qty: 6, unit: 'm' }], { kind: 'gown', color: '#7a2f3a', variant: 1, pattern: 'jacquard', accent: '#d6be9c', bg: '#e8d9d3' }, 'DF-D-1013', 0, false, 233),
  job(3, 'DF-O-24125', 'Custom three piece — Golap Festive', 'Monira Khatun', 3, 10, 5600, [{ item: 'Chiffon — Rose', qty: 8, unit: 'm' }, { item: 'Lace trim', qty: 5, unit: 'm' }], { kind: 'threepiece', color: '#b98787', variant: 3, pattern: 'dots', accent: '#d6be9c', bg: '#e5d8c3' }, 'DF-D-1007', 0, false, 234),
  job(4, 'DF-O-24119', 'Custom dress — Moyna Wrap', 'Jahid Hasan', 7, 2, 3200, [{ item: 'Crepe — Charcoal', qty: 3.5, unit: 'm' }, { item: 'Zipper — concealed', qty: 1, unit: 'pcs' }], { kind: 'dress', color: '#2f2c2a', variant: 2, accent: '#d6be9c', bg: '#ddd5c9' }, 'DF-D-1009', 5, true, 240),
  job(5, 'DF-O-24108', 'Custom kurti ×2 — Shefali Chikan', 'Salma Begum', 8, 1, 4400, [{ item: 'Mulmul — Ivory', qty: 7, unit: 'm' }, { item: 'Embroidery thread', qty: 3, unit: 'spool' }], { kind: 'kurti', color: '#efe5d4', variant: 3, pattern: 'jacquard', accent: '#d6be9c', bg: '#e5d8c3' }, 'DF-D-1002', 7, false, 237),
  job(6, 'DF-O-24140', 'Custom kurti — Kajol Straight', 'Abul Kalam', 4, 8, 2100, [{ item: 'Linen blend — Charcoal', qty: 2.5, unit: 'm' }], { kind: 'kurti', color: '#2f2c2a', variant: 2, accent: '#d6be9c', bg: '#ddd5c9' }, 'DF-D-1003', 0, false, 241),
  job(7, 'DF-O-24141', 'Custom dress — Shapla Midi', 'Jahid Hasan', 6, 3, 2900, [{ item: 'Poplin — Powder', qty: 3.5, unit: 'm' }], { kind: 'dress', color: '#9fb3c0', variant: 1, accent: '#d6be9c', bg: '#ece3d5' }, 'DF-D-1010', 0, false, 242),
  job(8, 'DF-O-24142', 'Custom three piece — Bakul Printed', 'Monira Khatun', 2, 12, 3300, [{ item: 'Cotton — Blue', qty: 6.5, unit: 'm' }], { kind: 'threepiece', color: '#4f6272', variant: 2, pattern: 'check', accent: '#d6be9c', bg: '#e5d8c3' }, 'DF-D-1006', 0, false, 243),
  job(9, 'DF-O-24143', 'Custom gown — Shiuli Organza', 'Kamal Uddin', 0, 22, 11200, [{ item: 'Organza — Lilac', qty: 8, unit: 'm' }], { kind: 'gown', color: '#b7a9c7', variant: 2, pattern: 'dots', accent: '#d6be9c', bg: '#e6ded2' }, 'DF-D-1015', 0, false, 244),
  job(10, 'DF-O-24115', 'Custom kurti — Madhabi Floral', 'Salma Begum', 9, 0, 2300, [{ item: 'Cotton voile — Sage', qty: 2.5, unit: 'm' }], { kind: 'kurti', color: '#7e8f78', variant: 0, pattern: 'floral', accent: '#d6be9c', bg: '#e8d9d3' }, 'DF-D-1004', 7, false, 245),
  job(11, 'DF-O-24144', 'Custom dress — Chameli Pleated', 'Abul Kalam', 5, -1, 4100, [{ item: 'Georgette — Mustard', qty: 4.5, unit: 'm' }], { kind: 'dress', color: '#c99a3b', variant: 1, pattern: 'stripe', accent: '#d6be9c', bg: '#e5d8c3' }, 'DF-D-1012', 0, true, 246),
  job(12, 'DF-O-24145', 'Custom three piece — Hasnahena Co-ord', 'Monira Khatun', 3, 9, 4100, [{ item: 'Linen blend — Camel', qty: 6.5, unit: 'm' }], { kind: 'threepiece', color: '#c4a47a', variant: 0, pattern: 'stripe', accent: '#d6be9c', bg: '#ece3d5' }, 'DF-D-1008', 0, false, 247),
];

// ── Inventory ────────────────────────────────────────────────
const inv = (id: string, name: string, group: InventoryItem['group'], unit: string, stock: number, reorder: number, unitCost: number, supplier: string, wastage: number): InventoryItem => ({ id, name, group, unit, stock, reorder, unitCost, supplier, wastage });
export const INVENTORY: InventoryItem[] = [
  inv('INV-001', 'Cotton lawn — Rose', 'Fabric', 'm', 148, 60, 450, 'Rahman Textiles', 3.2),
  inv('INV-002', 'Georgette — Rose', 'Fabric', 'm', 96, 80, 920, 'Dhaka Fabric House', 2.1),
  inv('INV-003', 'Silk katan — Burgundy', 'Fabric', 'm', 24, 30, 3200, 'Mirpur Katan Palli', 1.4),
  inv('INV-004', 'Mulmul — Ivory', 'Fabric', 'm', 212, 80, 620, 'Rahman Textiles', 2.8),
  inv('INV-005', 'Crepe — Charcoal', 'Fabric', 'm', 41, 50, 780, 'Dhaka Fabric House', 2.6),
  inv('INV-006', 'Velvet — Plum', 'Fabric', 'm', 58, 40, 1850, 'Narayanganj Weavers', 1.9),
  inv('INV-007', 'Poly thread — assorted', 'Thread', 'cone', 320, 120, 85, 'Sewing Supplies BD', 0.5),
  inv('INV-008', 'Pearl buttons 12mm', 'Buttons', 'pcs', 1850, 800, 6, 'Sewing Supplies BD', 1.1),
  inv('INV-009', 'Concealed zippers 22in', 'Zippers', 'pcs', 74, 100, 38, 'Sewing Supplies BD', 0.8),
  inv('INV-010', 'Gold lace trim', 'Lace', 'm', 130, 60, 140, 'Old Dhaka Trims', 2.2),
  inv('INV-011', 'Zari / embroidery thread', 'Embroidery', 'spool', 46, 40, 210, 'Old Dhaka Trims', 1.2),
  inv('INV-012', 'Garment boxes (premium)', 'Packaging', 'pcs', 210, 120, 55, 'PackCo Dhaka', 0.2),
  inv('INV-013', 'Tissue & dust covers', 'Packaging', 'pcs', 96, 150, 14, 'PackCo Dhaka', 0.4),
  inv('INV-014', 'Finished — ready-made kurti', 'Finished goods', 'pcs', 188, 60, 1150, 'In-house', 0),
];

export const SUPPLIERS = [
  { id: 'SUP-01', name: 'Rahman Textiles', contact: 'Abdur Rahman', phone: '+880 17•• ••• 118', category: 'Cotton & Mulmul', terms: 'Net 15', outstanding: 84500, rating: 4.7, status: 'Active' },
  { id: 'SUP-02', name: 'Dhaka Fabric House', contact: 'Imran Hossain', phone: '+880 18•• ••• 640', category: 'Georgette, Crepe', terms: 'Net 30', outstanding: 212000, rating: 4.5, status: 'Active' },
  { id: 'SUP-03', name: 'Mirpur Katan Palli', contact: 'Shafiqul Islam', phone: '+880 19•• ••• 201', category: 'Silk katan', terms: 'Advance 50%', outstanding: 0, rating: 4.9, status: 'Active' },
  { id: 'SUP-04', name: 'Old Dhaka Trims', contact: 'Kabir Ahmed', phone: '+880 16•• ••• 779', category: 'Lace & zari', terms: 'Net 7', outstanding: 18200, rating: 4.4, status: 'Active' },
  { id: 'SUP-05', name: 'Sewing Supplies BD', contact: 'Rokeya Begum', phone: '+880 17•• ••• 982', category: 'Thread, buttons, zippers', terms: 'Net 15', outstanding: 36400, rating: 4.6, status: 'Active' },
  { id: 'SUP-06', name: 'PackCo Dhaka', contact: 'Zubair Alam', phone: '+880 15•• ••• 365', category: 'Packaging', terms: 'Net 30', outstanding: 0, rating: 4.3, status: 'On hold' },
];

export const TAILORS = ['Salma Begum', 'Kamal Uddin', 'Monira Khatun', 'Jahid Hasan', 'Abul Kalam', 'Rahim Mia'];

// ── Admin analytics (deterministic demo series) ──────────────
const wave = (i: number, base: number, amp: number, seed = 0) => Math.round(base + Math.sin((i + seed) * 0.9) * amp + Math.cos((i + seed) * 0.37) * amp * 0.6 + ((i * 7919 + seed * 31) % 13) * (amp / 20));
export const DAILY_REVENUE = Array.from({ length: 30 }, (_, i) => ({ label: String(i + 1), value: wave(i, 118000, 34000, 2) * (i % 7 === 5 ? 1.25 : 1) }));
export const MONTHLY_REVENUE = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map((m, i) => ({
  label: m,
  ready: Math.round(1850000 + i * 92000 + Math.sin(i) * 160000 + (i === 2 || i === 3 || i === 10 ? 520000 : 0)),
  custom: Math.round(1250000 + i * 128000 + Math.cos(i) * 140000 + (i === 2 || i === 3 || i === 10 ? 610000 : 0)),
}));
export const SALES_BY_CATEGORY = [
  { label: 'Three Piece', value: 4820000 },
  { label: 'Kurti', value: 2960000 },
  { label: 'Dresses', value: 2310000 },
  { label: 'Premium', value: 3640000 },
  { label: 'Custom-made', value: 6180000 },
];
export const CUSTOMERS = [
  ['DF-C-00231', 'Nusrat Jahan', 'Gulshan', 'Premium', 7, 118400, -3],
  ['DF-C-00233', 'Tasnim Rahman', 'Dhanmondi', 'Premium', 5, 96200, -2],
  ['DF-C-00201', 'Farhana Akter', 'Uttara', 'Repeat', 4, 41800, -1],
  ['DF-C-00237', 'Tahmina Begum', 'Mohammadpur', 'Custom order', 3, 38600, -12],
  ['DF-C-00240', 'Ishrat Zahan', 'Bashundhara R/A', 'Custom order', 2, 17800, -8],
  ['DF-C-00234', 'Mahira Hossain', 'Mirpur', 'New', 1, 9800, -4],
  ['DF-C-00246', 'Sadia Karim', 'Mirpur', 'Repeat', 3, 24300, -2],
  ['DF-C-00212', 'Rubaiya Sultana', 'Banani', 'Repeat', 3, 29100, -10],
  ['DF-C-00250', 'Sumaiya Islam', 'Gulshan', 'Inactive', 2, 6900, -142],
  ['DF-C-00252', 'Lamia Chowdhury', 'Badda', 'New', 0, 0, -1],
  ['DF-C-00253', 'Anika Tabassum', 'Uttara', 'Abandoned cart', 0, 0, -6],
  ['DF-C-00219', 'Sabrina Haque', 'Dhanmondi', 'Premium', 6, 84500, -1],
  ['DF-C-00225', 'Nabila Ferdous', 'Kuril', 'Repeat', 4, 33200, -2],
  ['DF-C-00261', 'Priya Das', 'Khilgaon', 'Abandoned cart', 0, 0, -9],
].map((r) => ({ id: r[0] as string, name: r[1] as string, area: r[2] as string, segment: r[3] as string, orders: r[4] as number, spend: r[5] as number, last: isoDay(r[6] as number) }));
