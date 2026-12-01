import { CATEGORIES, DESIGNS, PRODUCTS, REVIEWS } from '../../core/data/catalog.data';
import { CUSTOMERS, SUPPLIERS, isoDay } from '../../core/data/ops.data';

export type ColKind = 'text' | 'money' | 'badge' | 'date' | 'num' | 'strong' | 'stars' | 'thumb';
export interface Col { key: string; label: string; kind?: ColKind; }
export interface FormField { key: string; label: string; type?: 'text' | 'number' | 'select' | 'date' | 'textarea'; options?: string[]; required?: boolean; full?: boolean; }
export interface ModuleCfg {
  title: string; sub: string; idKey: string; cols: Col[]; rows: Array<Record<string, unknown>>;
  filterKey?: string; addLabel?: string; fields?: FormField[]; statusKey?: string; statusCycle?: string[]; /** rows can have real photos uploaded (Products / Design Gallery) */ photos?: 'product' | 'design'; summary?: Array<{ l: string; fn: (r: Array<Record<string, any>>) => string }>; note?: string;
}

const money = (n: number) => '৳' + n.toLocaleString('en-IN');
const sum = (r: Array<Record<string, any>>, k: string) => r.reduce((s, x) => s + (Number(x[k]) || 0), 0);

export const MODULES: Record<string, ModuleCfg> = {
  customers: {
    title: 'Customers', sub: 'CRM segments, spend and activity', idKey: 'id', filterKey: 'segment', addLabel: 'Add customer',
    cols: [{ key: 'id', label: 'ID', kind: 'strong' }, { key: 'name', label: 'Name' }, { key: 'area', label: 'Area' }, { key: 'segment', label: 'Segment', kind: 'badge' }, { key: 'orders', label: 'Orders', kind: 'num' }, { key: 'spend', label: 'Lifetime spend', kind: 'money' }, { key: 'last', label: 'Last order', kind: 'date' }],
    rows: CUSTOMERS.map((c) => ({ ...c })),
    fields: [{ key: 'name', label: 'Full name', required: true }, { key: 'area', label: 'Area', required: true }, { key: 'segment', label: 'Segment', type: 'select', options: ['New', 'Repeat', 'Premium', 'Custom order', 'Inactive', 'Abandoned cart'] }],
    summary: [{ l: 'Customers listed', fn: (r) => String(r.length) }, { l: 'Premium', fn: (r) => String(r.filter((x) => x['segment'] === 'Premium').length) }, { l: 'Inactive / abandoned', fn: (r) => String(r.filter((x) => ['Inactive', 'Abandoned cart'].includes(x['segment'])).length) }, { l: 'Lifetime spend', fn: (r) => money(sum(r, 'spend')) }],
    note: 'Contact details are masked for roles without customer-data permission.',
  },
  products: {
    title: 'Products', sub: 'Ready-made catalogue — click Photos on a row to add real dress photos', idKey: 'sku', photos: 'product', filterKey: 'category', addLabel: 'Add product', statusKey: 'status', statusCycle: ['Active', 'Draft'],
    cols: [{ key: 'photo', label: '', kind: 'thumb' }, { key: 'sku', label: 'SKU', kind: 'strong' }, { key: 'name', label: 'Product' }, { key: 'category', label: 'Category' }, { key: 'price', label: 'Price', kind: 'money' }, { key: 'stock', label: 'Stock', kind: 'num' }, { key: 'status', label: 'Status', kind: 'badge' }],
    rows: PRODUCTS.map((p) => ({ sku: p.sku, name: p.name, category: p.category, price: p.price, stock: p.stock, status: p.stock === 0 ? 'Out of stock' : p.stock < 8 ? 'Low stock' : 'Active' })),
    fields: [{ key: 'name', label: 'Product name', required: true, full: true }, { key: 'category', label: 'Category', type: 'select', options: ['three-piece', 'kurti', 'dress'] }, { key: 'price', label: 'Price (৳)', type: 'number', required: true }, { key: 'stock', label: 'Opening stock', type: 'number' }],
    summary: [{ l: 'Products', fn: (r) => String(r.length) }, { l: 'Units in stock', fn: (r) => String(sum(r, 'stock')) }, { l: 'Low / out of stock', fn: (r) => String(r.filter((x) => x['status'] !== 'Active').length) }],
  },
  categories: {
    title: 'Categories', sub: 'Storefront categories & collections', idKey: 'id', addLabel: 'Add category', statusKey: 'status', statusCycle: ['Active', 'Hidden'],
    cols: [{ key: 'id', label: 'Slug', kind: 'strong' }, { key: 'name', label: 'Name' }, { key: 'products', label: 'Products', kind: 'num' }, { key: 'status', label: 'Status', kind: 'badge' }],
    rows: [...CATEGORIES.map((c) => ({ id: c.id, name: c.name, products: PRODUCTS.filter((p) => p.category === c.id || p.collection === c.id).length, status: 'Active' }))],
    fields: [{ key: 'name', label: 'Category name', required: true, full: true }],
  },
  designs: {
    title: 'Design Gallery', sub: 'Designs customers can choose for custom orders — click Photos to add a real photo', idKey: 'id', photos: 'design', filterKey: 'category', addLabel: 'Add design', statusKey: 'status', statusCycle: ['Active', 'Hidden'],
    cols: [{ key: 'photo', label: '', kind: 'thumb' }, { key: 'id', label: 'Design ID', kind: 'strong' }, { key: 'name', label: 'Name' }, { key: 'category', label: 'Category' }, { key: 'occasion', label: 'Occasion' }, { key: 'fabric', label: 'Fabric' }, { key: 'priceFrom', label: 'From', kind: 'money' }, { key: 'status', label: 'Status', kind: 'badge' }],
    rows: DESIGNS.map((d) => ({ id: d.id, name: d.name, category: d.category, occasion: d.occasion, fabric: d.fabric, priceFrom: d.priceFrom, status: 'Active' })),
    fields: [{ key: 'name', label: 'Design name', required: true }, { key: 'category', label: 'Category', type: 'select', options: ['three-piece', 'kurti', 'dress', 'gown'] }, { key: 'occasion', label: 'Occasion' }, { key: 'fabric', label: 'Fabric' }, { key: 'priceFrom', label: 'Starting price (৳)', type: 'number', required: true }],
    note: 'New designs are assigned the next Design ID automatically.',
  },
  reviews: {
    title: 'Reviews', sub: 'Moderate customer reviews', idKey: 'id', filterKey: 'status', statusKey: 'status', statusCycle: ['Published', 'Hidden', 'Pending'],
    cols: [{ key: 'name', label: 'Customer', kind: 'strong' }, { key: 'rating', label: 'Rating', kind: 'stars' }, { key: 'title', label: 'Title' }, { key: 'date', label: 'Date', kind: 'date' }, { key: 'status', label: 'Status', kind: 'badge' }],
    rows: REVIEWS.map((r, i) => ({ id: 'RV-' + (100 + i), name: r.name, rating: r.rating, title: r.title, date: r.date, status: i === 2 ? 'Pending' : 'Published' })),
    summary: [{ l: 'Reviews', fn: (r) => String(r.length) }, { l: 'Average rating', fn: (r) => (sum(r, 'rating') / (r.length || 1)).toFixed(1) }, { l: 'Pending moderation', fn: (r) => String(r.filter((x) => x['status'] === 'Pending').length) }],
  },
  suppliers: {
    title: 'Suppliers', sub: 'Fabric and material suppliers', idKey: 'id', addLabel: 'Add supplier', statusKey: 'status', statusCycle: ['Active', 'On hold'],
    cols: [{ key: 'id', label: 'ID', kind: 'strong' }, { key: 'name', label: 'Supplier' }, { key: 'category', label: 'Supplies' }, { key: 'terms', label: 'Terms' }, { key: 'outstanding', label: 'Outstanding', kind: 'money' }, { key: 'rating', label: 'Rating', kind: 'num' }, { key: 'status', label: 'Status', kind: 'badge' }],
    rows: SUPPLIERS.map((s) => ({ ...s })),
    fields: [{ key: 'name', label: 'Supplier name', required: true }, { key: 'category', label: 'Supplies', required: true }, { key: 'terms', label: 'Payment terms', type: 'select', options: ['Net 15', 'Net 30', 'Advance 50%', 'Cash'] }],
    summary: [{ l: 'Suppliers', fn: (r) => String(r.length) }, { l: 'Outstanding payables', fn: (r) => money(sum(r, 'outstanding')) }],
  },
  deliveries: {
    title: 'Deliveries', sub: 'Dispatch, riders and tracking', idKey: 'id', filterKey: 'status', statusKey: 'status', statusCycle: ['Ready to ship', 'Out for delivery', 'Delivered', 'Failed'],
    cols: [{ key: 'id', label: 'Delivery', kind: 'strong' }, { key: 'order', label: 'Order' }, { key: 'area', label: 'Area' }, { key: 'rider', label: 'Rider' }, { key: 'cod', label: 'COD to collect', kind: 'money' }, { key: 'eta', label: 'ETA', kind: 'date' }, { key: 'status', label: 'Status', kind: 'badge' }],
    rows: [
      ['DL-3301', 'DF-O-24122', 'Gulshan', 'Rafiq Mia', 4850, 0, 'Out for delivery'], ['DL-3302', 'DF-O-24131', 'Uttara', 'Jamal Uddin', 6450, 1, 'Ready to ship'], ['DL-3303', 'DF-O-24130', 'Dhanmondi', 'Rafiq Mia', 11750, 2, 'Ready to ship'],
      ['DL-3298', 'DF-O-24105', 'Mirpur', 'Sohel Rana', 0, -1, 'Delivered'], ['DL-3299', 'DF-O-24110', 'Banani', 'Jamal Uddin', 3200, -1, 'Delivered'], ['DL-3294', 'DF-O-24090', 'Mohammadpur', 'Sohel Rana', 2750, -3, 'Failed'],
    ].map((r) => ({ id: r[0], order: r[1], area: r[2], rider: r[3], cod: r[4], eta: isoDay(r[5] as number), status: r[6] })),
    summary: [{ l: 'Deliveries', fn: (r) => String(r.length) }, { l: 'Out for delivery', fn: (r) => String(r.filter((x) => x['status'] === 'Out for delivery').length) }, { l: 'COD to collect', fn: (r) => money(sum(r.filter((x) => x['status'] !== 'Delivered'), 'cod')) }],
    note: 'Click a status badge to advance the delivery. Rider apps and live GPS tracking arrive in the full build.',
  },
  finance: {
    title: 'Finance', sub: 'Revenue, collections, outstanding balances, refunds and profit', idKey: 'ref', filterKey: 'type',
    cols: [{ key: 'ref', label: 'Reference', kind: 'strong' }, { key: 'date', label: 'Date', kind: 'date' }, { key: 'type', label: 'Type', kind: 'badge' }, { key: 'desc', label: 'Description' }, { key: 'amount', label: 'Amount', kind: 'money' }],
    rows: [
      ['INV-9021', -1, 'Revenue', 'Ready-made sales — online', 214500], ['INV-9022', -1, 'Revenue', 'Custom dress sales', 389000], ['PAY-5510', -1, 'Collected', 'bKash settlements', 251300], ['PAY-5511', -1, 'Collected', 'Cash on delivery remittance', 118800],
      ['OUT-2210', 0, 'Outstanding', 'Custom orders — balance due', 267400], ['RF-0042', -2, 'Refund', 'Return DF-O-24071', 3950], ['INC-0120', -2, 'Revenue', 'Measurement charges', 21500], ['INC-0121', -2, 'Revenue', 'Delivery charges', 9680],
    ].map((r) => ({ ref: r[0], date: isoDay(r[1] as number), type: r[2], desc: r[3], amount: r[4] })),
    summary: [{ l: 'Revenue', fn: (r) => money(sum(r.filter((x) => x['type'] === 'Revenue'), 'amount')) }, { l: 'Collected', fn: (r) => money(sum(r.filter((x) => x['type'] === 'Collected'), 'amount')) }, { l: 'Outstanding', fn: (r) => money(sum(r.filter((x) => x['type'] === 'Outstanding'), 'amount')) }, { l: 'Refunds', fn: (r) => money(sum(r.filter((x) => x['type'] === 'Refund'), 'amount')) }],
    note: 'Revenue (invoiced), collected payments, outstanding balances and refunds are kept separate so profit is never overstated.',
  },
  expenses: {
    title: 'Expenses', sub: 'Operating and production costs', idKey: 'id', filterKey: 'category', addLabel: 'Record expense',
    cols: [{ key: 'id', label: 'ID', kind: 'strong' }, { key: 'date', label: 'Date', kind: 'date' }, { key: 'category', label: 'Category', kind: 'badge' }, { key: 'desc', label: 'Description' }, { key: 'amount', label: 'Amount', kind: 'money' }],
    rows: [
      ['EX-771', -1, 'Fabric Purchase', 'Rahman Textiles — cotton lawn 200m', 90000], ['EX-772', -2, 'Labor Cost', 'Production wages — week 48', 186000], ['EX-773', -3, 'Rent', 'Jamuna Future Park outlet — December', 145000], ['EX-774', -4, 'Electricity', 'Factory — November', 38600],
      ['EX-775', -5, 'Marketing', 'Meta ads — winter campaign', 24000], ['EX-776', -6, 'Packaging', 'Garment bags & boxes', 17800], ['EX-777', -6, 'Delivery', 'Courier & rider fuel', 21400], ['EX-778', -7, 'Salary', 'Staff salaries — November', 412000],
    ].map((r) => ({ id: r[0], date: isoDay(r[1] as number), category: r[2], desc: r[3], amount: r[4] })),
    fields: [{ key: 'category', label: 'Category', type: 'select', options: ['Fabric Purchase', 'Labor Cost', 'Salary', 'Rent', 'Electricity', 'Marketing', 'Packaging', 'Delivery', 'Other'] }, { key: 'amount', label: 'Amount (৳)', type: 'number', required: true }, { key: 'desc', label: 'Description', required: true, full: true }],
    summary: [{ l: 'Total expenses', fn: (r) => money(sum(r, 'amount')) }, { l: 'Largest category', fn: () => 'Salary' }],
  },
  marketing: {
    title: 'Marketing', sub: 'Campaigns, coupons and banners', idKey: 'id', filterKey: 'type', addLabel: 'New campaign', statusKey: 'status', statusCycle: ['Draft', 'Live', 'Ended'],
    cols: [{ key: 'id', label: 'ID', kind: 'strong' }, { key: 'name', label: 'Campaign' }, { key: 'type', label: 'Channel' }, { key: 'reach', label: 'Reach', kind: 'num' }, { key: 'orders', label: 'Orders', kind: 'num' }, { key: 'spend', label: 'Spend', kind: 'money' }, { key: 'status', label: 'Status', kind: 'badge' }],
    rows: [['MK-41', 'Winter collection launch', 'Email', 8200, 61, 0, 'Live'], ['MK-42', 'Meta — custom fitting', 'Meta Ads', 54000, 38, 24000, 'Live'], ['MK-43', 'DOLA10 welcome coupon', 'Coupon', 0, 112, 0, 'Live'], ['MK-44', 'Abandoned-cart reminder', 'SMS', 640, 17, 1900, 'Live'], ['MK-39', 'Eid collection', 'WhatsApp', 3100, 84, 0, 'Ended']].map((r) => ({ id: r[0], name: r[1], type: r[2], reach: r[3], orders: r[4], spend: r[5], status: r[6] })),
    fields: [{ key: 'name', label: 'Campaign name', required: true, full: true }, { key: 'type', label: 'Channel', type: 'select', options: ['Email', 'SMS', 'WhatsApp', 'Meta Ads', 'Coupon'] }],
    note: 'Meta Pixel, Conversions API, GA4, SMS, email and WhatsApp are integration points — not connected in this preview.',
  },
  content: {
    title: 'Website Content', sub: 'Homepage banners, pages and announcement bar', idKey: 'id', filterKey: 'type', addLabel: 'Add content', statusKey: 'status', statusCycle: ['Published', 'Draft'],
    cols: [{ key: 'id', label: 'ID', kind: 'strong' }, { key: 'title', label: 'Title' }, { key: 'type', label: 'Type' }, { key: 'updated', label: 'Updated', kind: 'date' }, { key: 'status', label: 'Status', kind: 'badge' }],
    rows: [['CMS-01', 'Hero — Your Perfect Fit', 'Banner', -2, 'Published'], ['CMS-02', 'Announcement bar', 'Banner', -5, 'Published'], ['CMS-03', 'About us', 'Page', -30, 'Published'], ['CMS-04', 'Our story', 'Page', -30, 'Published'], ['CMS-05', 'Return & exchange policy', 'Policy', -12, 'Published'], ['CMS-06', 'Eid colour guide', 'Blog', -26, 'Published'], ['CMS-07', 'Winter hero (scheduled)', 'Banner', -1, 'Draft']].map((r) => ({ id: r[0], title: r[1], type: r[2], updated: isoDay(r[3] as number), status: r[4] })),
    fields: [{ key: 'title', label: 'Title', required: true, full: true }, { key: 'type', label: 'Type', type: 'select', options: ['Banner', 'Page', 'Policy', 'Blog'] }],
  },
};
