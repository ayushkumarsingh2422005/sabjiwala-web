# Nakai Organic — Build Plan

Organic vegetables + seeds marketplace. In-house delivery only (no 3PL).  
Stack: **Next.js 16**, **MongoDB**, **Cloudinary**, **Brevo**, **Razorpay**, **Telegram Bot**.  
Future: native app (API-first from day one).

---

## Roles

| Role | Access |
|------|--------|
| **Customer** | Browse, cart, email+password login, order, pay, track |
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
- Email + password login / register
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

- Email + password login
- Today’s assigned orders + route list
- Status: Assigned → Picked → Out for delivery → Delivered / Failed
- Proof note / optional photo (Cloudinary)
- Earnings summary (simple)

### Cross-cutting (essentials)

- Role-based auth + JWT/session
- Order state machine + stock lock on paid order
- Razorpay webhooks (verify payment, idempotent)
- Brevo: order confirm / status mails (noreply) — optional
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
  - [x] Store: home, shop + filters, PDP, cart, checkout, orders, email auth, about
  - [x] Admin: dashboard, products, inventory, orders, partners, settings
  - [x] Partner: login, order list, order detail + status actions
- [x] Mobile + desktop layouts (incl. mobile nav)
- [x] Shared UI kit (buttons, inputs, tables, status chips)

- **Exit met:** design system + screen set ready for Phase 2

### Phase 2 — Foundation ✅ COMPLETE

- [x] Env: `.env.example` + `.env.local`
- [x] MongoDB connection (`lib/db.ts`)
- [x] Schemas: User, Product, Category, Cart, Order, Address, Partner, Settings, Otp
- [x] Auth: **email + password** for customer / admin / partner (JWT httpOnly cookie)
- [x] API: `/api/auth/login`, `/api/auth/register`, `logout`, `me`, `/api/health`
- [x] Cloudinary helper
- [x] Brevo helper (transactional mail)
- [x] Seed script: `npm run seed`
- [x] Login UIs wired for all 3 roles
- [x] MongoDB connected · `/api/health` green
- **Exit met:** foundation ready for Phase 3

### Phase 3 — Catalog & Inventory ✅ COMPLETE

- [x] Public catalog from Mongo + filters/sort
- [x] Admin product CRUD (modal) + soft delete
- [x] Stock management + low-stock (Inventory)
- [x] Cloudinary upload API for product images
- [ ] Category admin UI (types vegetable/seed seeded)
- **Exit met:** browse + manage catalog end-to-end

### Phase 4 — Cart, Checkout & Payments ✅ COMPLETE

- [x] Cart API + header count + add-to-cart (login required)
- [x] Checkout with profile address prefill
- [x] Payment methods (Amazon-style):
  - **COD** — cash to delivery partner (+ COD fee)
  - **Online via Razorpay** — UPI, credit/debit card, netbanking, wallets
- [x] Razorpay order create + verify + webhook
- [x] COD → Confirmed; online → Paid → Confirmed
- [x] Stock decrement on COD place / payment verify
- [x] Order confirm email (Brevo)
- [x] Telegram: new order alert
- [x] Orders page from Mongo
- **Exit met:** customer can place COD or online-paid order

### Phase 5 — Orders & Delivery Ops ✅ COMPLETE

- [x] Admin order board + assign partner
- [x] Partner panel: status updates (Assigned → … → Delivered/Failed)
- [x] Customer order tracking + cancel (pre-pickup)
- [x] Cancel / fail / refund path (Razorpay refund when paid)
- [x] Zones, delivery fee, min order, COD fee (admin settings)
- [x] Telegram: assign, status, cancel alerts
- [x] Admin dashboard from live Mongo stats
- **Exit met:** full in-house delivery loop works

### Phase 6 — Hardening & Launch

- Dashboard metrics, low-stock alerts
- Rate limits on auth, webhook security
- SEO, legal pages, error monitoring
- Perf, image optimization, basic analytics
- Deploy + env production checklist
- **Exit:** production-ready web app

### Phase 7 — Future (post-launch)

- Coupons, subscriptions / weekly box
- Reviews, push notifications
- Advanced Telegram commands (reply / quick actions)
- Invoices / GST reports

### Phase 8 — Customer mobile app (next)

Native **customer-only** app that reuses this backend’s APIs.

**Auth (ready on API):**
- [x] Login / register accept `client: "app"`
- [x] Response includes `token` + `expiresIn` (180 days for app)
- [x] All protected APIs accept `Authorization: Bearer <token>` (cookie still works for web)

**App build checklist (when project link is provided):**
- [ ] Scaffold customer app (Expo / React Native)
- [ ] Secure token storage (SecureStore / Keychain)
- [ ] Auth screens: login, register, forgot password
- [ ] Catalog browse + product detail
- [ ] Cart + checkout (COD + Razorpay)
- [ ] Orders list + detail + track journey + delivery OTP
- [ ] Profile + addresses
- [ ] Point `API_BASE_URL` at production / staging web API
- [ ] Push notifications (optional, later)

**App API usage:**
```
POST /api/auth/login  { email, password, role: "customer", client: "app" }
→ { ok, token, expiresIn, user }

Authorization: Bearer <token>
on /api/cart, /api/orders, /api/account/profile, …
```

---

## Integrations Checklist

| Service | Use |
|---------|-----|
| MongoDB | All data |
| Cloudinary | Product + proof media |
| Brevo | Transactional mail (optional) |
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

*Phase 1–5 complete. Auth ready for mobile (`client: "app"` + Bearer). Next: Phase 6 hardening and/or Phase 8 customer app when project link is shared.*
