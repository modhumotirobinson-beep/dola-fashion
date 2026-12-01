# Delivery B — Backend plan (for approval)

## Solution layout
```
DolaFashion.sln
  src/DolaFashion.Domain          entities, enums, domain rules (no dependencies)
  src/DolaFashion.Application     services, DTOs, FluentValidation validators, repository interfaces, mapping
  src/DolaFashion.Infrastructure  EF Core (AppDbContext, Fluent API configurations, migrations), repositories, JWT/refresh-token service, seeder, file storage, notification adapters
  src/DolaFashion.Api             controllers, global exception middleware, auth, Swagger, DI composition
```
Patterns: repository + unit of work, service layer, DTOs only at the API boundary, FluentValidation, global exception-handling middleware (RFC 7807 problem details), JWT access tokens (15 min) + rotating refresh tokens, policy-based RBAC.

## Data conventions
BDT amounts `decimal(12,2)`, quantities `decimal(12,3)`, coordinates `decimal(9,6)`. Indexes on all foreign keys, unique indexes on email, SKU, booking/order/design/production numbers, and composite `(StaffId, Date, Slot)` for double-booking prevention (filtered unique index on active bookings).

## First migration (as requested)
- **Identity:** Users, Roles, UserRoles, RefreshTokens, UserAddresses (Latitude, Longitude, ZoneId)
- **CMS / leads / SEO:** WishlistItems, CmsPages, GalleryItems, ContactLeads, SeoSettings
- **Seeder:** default roles and Admin user (password from environment / user-secrets, never committed)

Then, in order: catalogue → bookings & measurements → orders & payments → production & inventory → finance & CRM.

## Decisions needed before Delivery B
1. **Roles.** Your backend list is *Guest, Customer, Admin, Tailor, Manager, Sales, Delivery, Rider*; the product brief lists 12 (Super Admin, Operations Manager, Store Manager, Production Manager, Accountant, Marketing Manager, Customer Support, Female Measurement Staff, Tailor, QC Staff, Delivery Staff, Customer). The preview shows the 12-role matrix. Proposal: implement the 8 as base roles and model the rest as **permission sets** (so "Female Measurement Staff", "QC Staff", "Accountant" are configurable on top of Tailor/Manager/Sales). Please confirm.
2. **Payments:** which gateway accounts (bKash, Nagad, card provider) will be used for sandbox testing?
3. **SMS / email / WhatsApp providers.**
4. **Hosting** target for API and SQL Server (Azure, VPS, on-prem).
5. **Real photography** for the catalogue, and the final Bangla copy.
