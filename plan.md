# Nakai Organic — Build Plan

Organic vegetables + seeds marketplace. In-house delivery only (no 3PL).  
Stack: **Next.js 16**, **MongoDB**, **Cloudinary**, **Brevo**, **Razorpay**, **Telegram Bot**.  
Future: native app (API-first from day one).

---

## Roles

| Role | Access |
|------|--------|
| **Customer** | Browse, cart, phone OTP login, order, pay, track |
| **Admin** | Inventory, orders, partners, pricing, zones, Telegram alerts |
| **Delivery Partner** | Assigned orders, status updates while delivering |

---

## Design Direction (all UI)

- Not boxy / dashboard-card heavy on storefront
- Minimal rounded corners — prefer sharp or soft-square only where needed
- Brand-led, organic produce feel; real food imagery
- Responsive web first; reusable components for later mobile app
- Separate visual language: storefront vs admin vs partner panel

---

## Feature Map

### Storefront (Customer)

- Home, category browse (Vegetables / Seeds), search & filters
- Product detail (unit, price, stock, organic notes, images)
- Cart + multi-address save
- Phone OTP login / register (Brevo)
- Checkout → COD + online (Razorpay: UPI / card / netbanking / wallets)
- Order history + live status
- Cancel request (pre-dispatch only)
- Profile, addresses, support contact

### Admin Panel

- Dashboard (orders today, low stock, pending assign)
- Products CRUD (veg + seeds fields, units: kg / g / pcs / packet)
- Inventory (stock in/out, low-stock flag)
- Categories & variants
- Media upload via Cloudinary
- Orders: view, accept/reject, assign partner, refunds
- Delivery partners CRUD + activate/deactivate
- Delivery zones / slots / fee / min-order settings
- Coupons (optional Phase 5+)
- Customers list
- Telegram: notify new order, payment, cancel, low stock, partner updates

### Delivery Partner Panel

- Phone/password or OTP login
- Today’s assigned orders + route list
- Status: Assigned → Picked → Out for delivery → Delivered / Failed
- Proof note / optional photo (Cloudinary)
- Earnings summary (simple)

### Cross-cutting (essentials)

- Role-based auth + JWT/session
- Order state machine + stock lock on paid order
- Razorpay webhooks (verify payment, idempotent)
- Brevo: OTP, order confirm, status mails (noreply)
- Telegram bot for admin activity stream
- Soft delete, audit timestamps
- SEO basics + legal (Privacy, Terms, Refund)
- Env-based config, API routes ready for future mobile app
- GST/invoice fields if required later

---

## Order Status Flow

```
Placed → Paid → Confirmed → Assigned → Picked → Out for Delivery → Delivered
                                         ↘ Cancelled / Failed / Refunded
```

---

## Phases

### Phase 1 — UI Design ✅ COMPLETE

- [x] Brand tokens, typography, color, spacing (limited radius)
- [x] High-fidelity screens (mock data, no backend):
  - [x] Store: home, shop + filters, PDP, cart, checkout, orders, auth OTP, about
  - [x] Admin: dashboard, products, inventory, orders, partners, settings
  - [x] Partner: login, order list, order detail + status actions
- [x] Mobile + desktop layouts (incl. mobile nav)
- [x] Shared UI kit (buttons, inputs, tables, status chips)

- **Exit met:** design system + screen set ready for Phase 2

### Phase 2 — Foundation 🔄 IN PROGRESS

- [x] Env: `.env.example` + `.env.local` (dummy keys — replace later)
- [x] MongoDB connection (`lib/db.ts`)
- [x] Schemas: User, Product, Category, Cart, Order, Address, Partner, Settings, Otp
- [x] Auth helpers: JWT session cookie + phone OTP (Brevo mock `123456`)
- [x] API: `/api/auth/send-otp`, `verify-otp`, `logout`, `me`, `/api/health`
- [x] Cloudinary helper (mocks until real keys)
- [x] Brevo helper (mock mode default)
- [x] Seed script: `npm run seed`
- [x] Customer login UI wired to OTP APIs
- [ ] Admin / partner login fully wired + password path polish
- [ ] Confirm MongoDB running + seed + health green
- **Exit:** login works for all 3 roles; empty shells wired to DB

### Phase 3 — Catalog & Inventory

- Public catalog + search/filter
- Admin product & category CRUD
- Stock management + low-stock
- Cloudinary images on products
- **Exit:** browse + manage catalog end-to-end

### Phase 4 — Cart, Checkout & Payments

- Cart, addresses, checkout
- Payment methods (Amazon-style):
  - **COD** — cash to delivery partner (+ optional COD fee)
  - **Online via Razorpay** — UPI, credit/debit card, netbanking, wallets
- Razorpay order create + verify + webhooks (online only)
- COD orders: skip Paid → Confirmed → assign partner
- Stock decrement on successful pay / COD confirm
- Order confirm email (Brevo)
- Telegram: new order alert (COD vs paid)
- **Exit:** customer can place COD or online-paid order

### Phase 5 — Orders & Delivery Ops

- Admin order board + assign partner
- Partner panel: accept status updates
- Customer order tracking
- Cancel / fail / refund path (Razorpay refund where needed)
- Zones, delivery fee, min order
- Telegram: assign, status, cancel alerts
- **Exit:** full in-house delivery loop works

### Phase 6 — Hardening & Launch

- Dashboard metrics, low-stock alerts
- Rate limits on OTP, webhook security
- SEO, legal pages, error monitoring
- Perf, image optimization, basic analytics
- Deploy + env production checklist
- **Exit:** production-ready web app

### Phase 7 — Future (post-launch)

- Native mobile app (reuse APIs)
- Coupons, subscriptions / weekly box
- Reviews, push notifications
- Advanced Telegram commands (reply / quick actions)
- Invoices / GST reports

---

## Integrations Checklist

| Service | Use |
|---------|-----|
| MongoDB | All data |
| Cloudinary | Product + proof media |
| Brevo | OTP + transactional mail |
| Razorpay | Online payments (UPI/card/NB/wallets) + refunds + webhooks; COD handled in-app |
| Telegram Bot | Admin activity notifications |

---

## Suggested Schema Sketch

- **User** — phone, role (`customer`  `admin`  `partner`), profile
- **Product** — type (`vegetable`  `seed`), unit, price, stock, images, active
- **Order** — items, address, amounts, paymentId, status, partnerId
- **Address** — userId, geo/zone optional
- **Partner** — userId, active, zones
- **Settings** — fees, min order, Telegram chatId, business info

---

## Phase 1 Deliverables — ✅ COMPLETE

1. [x] Design tokens + layout rules (anti-boxy, low radius)
2. [x] Storefront screen set
3. [x] Admin screen set
4. [x] Partner screen set
5. [x] Shared component list for build

---

*Phase 1 complete. Next: Phase 2 — Foundation (MongoDB, auth, Cloudinary).*
