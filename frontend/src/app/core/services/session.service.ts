import { Injectable } from '@angular/core';

/** Design-preview stand-in for authentication. Real JWT + refresh-token auth arrives in the full implementation. */
export const DEMO_USERS = {
  customer: { id: 'DF-C-00231', name: 'Nusrat Jahan', email: 'nusrat@example.com', phone: '+880 17•• ••• 408', area: 'Gulshan', since: 'March 2026', tier: 'Premium member' },
  admin: { id: 'U-001', name: 'Ayesha Siddiqua', role: 'Super Admin' },
  staff: { id: 'S-01', name: 'Rima Akter', role: 'Female Measurement Staff' },
  factory: { id: 'U-014', name: 'Md. Harun-or-Rashid', role: 'Production Manager' },
};

export const ROLES = [
  { id: 'super-admin', name: 'Super Admin', users: 2 },
  { id: 'ops-manager', name: 'Operations Manager', users: 2 },
  { id: 'store-manager', name: 'Store Manager', users: 3 },
  { id: 'prod-manager', name: 'Production Manager', users: 2 },
  { id: 'accountant', name: 'Accountant', users: 2 },
  { id: 'marketing', name: 'Marketing Manager', users: 1 },
  { id: 'support', name: 'Customer Support', users: 4 },
  { id: 'measure-staff', name: 'Female Measurement Staff', users: 7 },
  { id: 'tailor', name: 'Tailor / Production Staff', users: 24 },
  { id: 'qc', name: 'Quality Control Staff', users: 3 },
  { id: 'delivery', name: 'Delivery Staff', users: 9 },
  { id: 'customer', name: 'Customer', users: 1286 },
];

@Injectable({ providedIn: 'root' })
export class SessionService {
  readonly customer = DEMO_USERS.customer;
  readonly admin = DEMO_USERS.admin;
  readonly staff = DEMO_USERS.staff;
  readonly factory = DEMO_USERS.factory;
}
