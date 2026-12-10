# Delivery App — Next.js + Prisma + Vercel Postgres

A full-stack delivery app (customers, vendors, riders, admins) built as a single Next.js 14 app (App Router), ready to deploy on Vercel. Replaces the earlier Express/React/MongoDB stack with Next.js API routes and Vercel Postgres via Prisma.

## Stack

- **Framework:** Next.js 14 (App Router), React 18
- **Database:** Vercel Postgres (Neon under the hood) via **Prisma ORM**
- **Auth:** JWT bearer tokens (stored in `localStorage`), bcrypt password hashing
- **Styling:** Tailwind CSS

## Project structure

```
delivery-app-next/
├── prisma/
│   └── schema.prisma        # User, Product, Order models + Role/OrderStatus enums
├── src/
│   ├── app/
│   │   ├── layout.jsx
│   │   ├── page.jsx          # Home / product listing
│   │   ├── login/page.jsx
│   │   ├── register/page.jsx
│   │   ├── cart/page.jsx
│   │   ├── orders/page.jsx
│   │   └── api/
│   │       ├── auth/{register,login,me}/route.js
│   │       ├── products/route.js          # GET (list) / POST (create)
│   │       ├── products/[id]/route.js     # GET / PUT / DELETE
│   │       ├── orders/route.js            # GET (list) / POST (create)
│   │       ├── orders/[id]/route.js       # GET
│   │       └── orders/[id]/status/route.js # PATCH (update status/assign rider)
│   ├── lib/
│   │   ├── prisma.js   # Prisma client singleton
│   │   ├── auth.js     # JWT sign/verify
│   │   └── api.js      # client-side fetch wrapper (attaches Bearer token)
│   ├── context/         # AuthContext, CartContext
│   └── components/      # Navbar, ProductCard
```

## Setup

### 1. Create a Vercel Postgres database

In your Vercel dashboard: **Project → Storage → Create Database → Postgres**. Vercel will give you env vars — copy `POSTGRES_PRISMA_URL` and `POSTGRES_URL_NON_POOLING`.

### 2. Local setup

```bash
npm install
cp .env.example .env
```

Fill in `.env` with the values from Vercel (or a local Postgres instance) and a random `JWT_SECRET`.

```bash
npx prisma db push   # creates tables from prisma/schema.prisma
npm run dev
```

After pulling a change that updates `prisma/schema.prisma`, stop the dev server,
run `npx prisma db push` again to apply the new tables and indexes to your
configured database, then restart the dev server with `npm run dev`.

App runs at `http://localhost:3000`.

### 3. Deploy to Vercel

```bash
npm i -g vercel
vercel
```

Add `POSTGRES_PRISMA_URL`, `POSTGRES_URL_NON_POOLING`, and `JWT_SECRET` as Environment Variables in the Vercel project settings (Storage-linked ones are added automatically if you provision the DB from within the project). Vercel runs `prisma generate` automatically via the `postinstall` script.

## Why no Socket.IO anymore

The original doc used Socket.IO for live order updates. Vercel's serverless functions don't hold persistent connections, so long-lived WebSocket servers don't work there. The Orders page instead **polls** `/api/orders` every 8 seconds. If you want real push updates later, swap that polling for a managed realtime service like **Pusher** or **Ably** (both have Vercel-friendly free tiers), or Vercel's own **Postgres LISTEN/NOTIFY**-based options.

#
# What's included vs. what's next

**Working now:** registration/login (JWT), role selection (customer/vendor/rider/admin), product browsing, add-to-cart, checkout (address + payment method selection), order placement, order list with polling-based status refresh, role-gated API routes (only vendors/admins can create products; only riders/vendors/admins can update order status).

**Still to build:**
- Vendor dashboard UI (the `POST/PUT/DELETE /api/products/[id]` routes already exist)
- Rider dashboard + location sharing UI
- Admin dashboard
- Real Airtel Money / Mpamba payment gateway integration (currently just a stored string)
- Image uploads (wire up a provider like Vercel Blob or Cloudinary — `product.image` is just a URL field)
- Google Maps integration for delivery tracking

## Security checklist

- [x] JWT authentication
- [x] Password hashing (bcrypt)
- [x] Role-based route guards
- [ ] Input validation (add `zod` schemas to route handlers before production)
- [ ] Rate limiting (Vercel Edge Middleware + a KV store, or a service like Upstash Ratelimit)
- [x] HTTPS (handled automatically by Vercel)
- [ ] Rotate `JWT_SECRET` and never commit `.env`
