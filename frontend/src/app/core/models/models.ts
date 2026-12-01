import { ArtSpec } from '../../shared/ui/art';

// ── Catalogue ────────────────────────────────────────────────
export type CategoryId = 'three-piece' | 'kurti' | 'dress' | 'seasonal' | 'premium' | 'custom';

export interface ColorOpt {
  name: string;
  hex: string;
}

export interface Category {
  id: CategoryId;
  name: string;
  tagline: string;
  art: ArtSpec;
  link: string;
}

export interface Product {
  id: string;
  sku: string;
  slug: string;
  name: string;
  category: 'three-piece' | 'kurti' | 'dress';
  collection?: 'seasonal' | 'premium';
  price: number;
  compareAt?: number;
  sizes: string[];
  soldOut: string[];
  colors: ColorOpt[];
  fabric: string;
  fabricDetail: string;
  description: string;
  care: string[];
  stock: number;
  rating: number;
  reviews: number;
  isNew: boolean;
  isBest: boolean;
  occasion: string;
  style: string;
  art: ArtSpec;
  photos?: string[]; // real photography URLs (optional – replaces generated art)
  createdAt: string;
}

export interface Review {
  name: string;
  rating: number;
  date: string;
  title: string;
  body: string;
  verified: boolean;
  fit?: string;
}

export interface Design {
  id: string; // DF-D-1001
  name: string;
  category: 'three-piece' | 'kurti' | 'dress' | 'gown';
  style: string;
  color: string;
  occasion: string;
  fabric: string;
  priceFrom: number;
  art: ArtSpec;
}

export interface Fabric {
  id: string;
  name: string;
  feel: string;
  perMeter: number;
  art: ArtSpec;
  bestFor: string;
}

// ── Staff & booking ──────────────────────────────────────────
export interface StaffMember {
  id: string;
  name: string;
  gender: 'Female';
  verified: boolean;
  verifiedOn?: string;
  areas: string[];
  rating: number;
  visits: number;
  onTime: number;
  phoneMasked: string;
  status: 'Active' | 'On leave' | 'Pending verification';
}

export type BookingStatus =
  | 'Requested'
  | 'Assigned'
  | 'Accepted'
  | 'Confirmed'
  | 'In progress'
  | 'Measurement submitted'
  | 'Completed'
  | 'Cancelled';

export interface Booking {
  id: string;
  customerName: string;
  customerId: string;
  phone: string;
  email: string;
  address: string;
  area: string;
  service: string;
  category: string;
  designId?: string;
  designMode: string;
  fabric?: string;
  color?: string;
  neckline?: string;
  sleeve?: string;
  length?: string;
  instructions?: string;
  date: string; // yyyy-mm-dd
  slot: string;
  staffId: string | null;
  status: BookingStatus;
  charge: number;
  payment: string;
  paid: boolean;
  createdAt: string;
}

// ── Measurements ─────────────────────────────────────────────
export interface MeasureVersion {
  version: number;
  date: string;
  by: string;
  note: string;
}
export interface MeasurementProfile {
  id: string;
  name: string;
  date: string;
  fit: 'Slim' | 'Regular' | 'Loose';
  unit: 'in' | 'cm';
  staff: string;
  status: 'Approved' | 'Pending customer approval' | 'Pending admin approval';
  values: Record<string, number>;
  preferences: { length: string; sleeve: string; notes: string };
  history: MeasureVersion[];
}

// ── Orders ───────────────────────────────────────────────────
export type OrderType = 'Ready-made' | 'Custom';
export interface OrderLine {
  name: string;
  sku?: string;
  qty: number;
  price: number;
  size?: string;
  color?: string;
  art: ArtSpec;
  designId?: string;
}
export interface Order {
  id: string;
  type: OrderType;
  customer: string;
  placedOn: string;
  lines: OrderLine[];
  total: number;
  paid: number;
  payment: string;
  stepIndex: number;
  eta: string;
  channel: 'Online' | 'Outlet';
  area: string;
  rider?: string;
}

// ── Factory ──────────────────────────────────────────────────
export interface QcItem {
  label: string;
  ok: boolean;
}
export interface ProductionJob {
  id: string; // PR-xxxx
  orderId: string;
  customerId: string;
  designId: string;
  measurementId: string;
  title: string;
  tailor: string;
  manager: string;
  stage: number;
  due: string;
  cost: number;
  materials: Array<{ item: string; qty: number; unit: string }>;
  qc: QcItem[];
  qcApproved: boolean;
  art: ArtSpec;
  priority: 'Normal' | 'Rush';
  consumed: boolean;
}

export interface InventoryItem {
  id: string;
  name: string;
  group: 'Fabric' | 'Thread' | 'Buttons' | 'Zippers' | 'Lace' | 'Embroidery' | 'Packaging' | 'Finished goods';
  unit: string;
  stock: number;
  reorder: number;
  unitCost: number;
  supplier: string;
  wastage: number;
}
