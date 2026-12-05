# Restaurant Management System

A complete digital solution for restaurants, cafés, cloud kitchens, food courts and restaurant chains.

**Phase 1 — POS + QR Menu (this release):**

- **POS & Smart Billing** — category menu grid, tap-to-add bill, quantity controls, discount (flat ৳ or %), VAT, printable receipt
- **Dine-in, Takeaway & Online Orders** — three order types in one till, table picker for dine-in
- **QR Code Digital Menu & Ordering** — every table gets a printable QR code; guests scan, browse the photo menu and send orders straight to the kitchen
- **Table Management** — 8 default tables, free / occupied / reserved status, per-table current order
- **Live Kitchen Display System (KDS)** — active orders board, New → Preparing → Ready → Served, elapsed time per order, auto-refresh
- **Orders & Payments** — today's sales summary, Cash / bKash / Nagad / Card breakdown, collect payment per order
- **Manage** — add/edit/delete dishes, categories, tables, restaurant name, VAT %, payment methods on/off, one-tap starter menu (10 Bangladeshi dishes, 5 categories, 8 tables)

All data is stored on the device (localStorage) — no backend or account needed. One codebase runs as a website and as an Android app (Capacitor).

## Tech Stack

Vite + React + TypeScript, Capacitor 7, `react-qr-code` for table QR codes.

## Run on the Web

```bash
npm install
npm run dev
```

Open http://localhost:5173 — tap **Manage → Load starter menu** to seed the demo menu and tables.

## Build for Production

```bash
npm run build
```

## Android App (Capacitor)

```bash
npm run cap:init
npm run cap:add:android
npm run build
npm run cap:sync
npm run cap:open:android
```

Then build the APK/AAB from Android Studio. The app id is `com.rasel620.restaurantpos`.

## Deploy to GitHub Pages

```bash
npm run build
```

The project uses `base: './'` in `vite.config.ts`, so the `dist/` output works from any sub-path. Publish `dist/` with GitHub Pages (for example with a deploy workflow, or by copying `dist/` contents to the Pages branch).

## Roadmap

- Phase 2: Inventory & stock, recipe & food cost, customer & loyalty, staff & attendance
- Phase 3: Expense & accounting, sales reports & analytics, multi-branch, WhatsApp & payment integration
