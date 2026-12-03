# FreshCart

An e-commerce storefront built with **Next.js 15 (App Router)**, **TypeScript (`strict`)**, **NextAuth v4**, and **Server Actions**, backed by the [Route E-Commerce API](https://ecommerce.routemisr.com/api/v1).

## Tech Stack

- **Framework:** Next.js 15 (`App Router`, Server Components, Suspense streaming, route groups)
- **Language:** TypeScript (`strict: true`)
- **Authentication:** NextAuth v4 (`CredentialsProvider`, encrypted JWT sessions, `next-auth/middleware`)
- **Mutations & Forms:** Next.js Server Actions (`"use server"`), React 19 `useActionState`, `useFormStatus`, `useTransition`, `useOptimistic`
- **Validation:** Zod v4
- **Styling & UI:** Tailwind CSS v4, Swiper, Sonner

## Features

- **Authentication & Account Management**
  - Credentials sign-in via NextAuth with server-only upstream JWT storage and middleware protection on `/cart`, `/wishlist`, `/checkout`, `/orders`, and `/profile`.
  - Registration with Zod validation for Egyptian mobile numbers and strong passwords.
  - 3-step password recovery flow (`/forgot-password`) using `HttpOnly` cookies.
  - Profile updates, saved delivery address management, and password changes (`/profile`).
- **Catalog & Browsing**
  - Streaming home page with promotional hero slider, category carousel, featured products, and brand showcase.
  - URL-synced catalog filtering (`/products`) with debounced search, category, brand, subcategory, price range, sorting, and pagination.
  - Product detail pages (`/products/[id]`) with image gallery, discount pricing, stock status, customer reviews (create, edit, and delete with ownership verification), and related products.
  - Dedicated browsing pages for categories, subcategories, and brands.
- **Cart, Wishlist & Checkout**
  - Optimistic wishlist toggling on product cards and detail pages, plus `/wishlist`.
  - Cart management (`/cart`) with quantity steppers, item removal, clear-cart confirmation dialog, and server-synced Navbar counters.
  - Checkout (`/checkout`) supporting saved or new shipping addresses, Cash on Delivery, and Stripe online checkout (`/allorders` callback handling).
  - Order history (`/orders`) sorted newest-first with payment and delivery statuses.

## Getting Started

### Prerequisites

- Node.js 20+ (or 18.18+) and `npm`

### Installation & Local Development

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create `.env.local` from `.env.example` and set a secret for NextAuth:

   ```bash
   cp .env.example .env.local
   openssl rand -base64 32
   ```

3. Start the development server:

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

### Verification

```bash
npx tsc --noEmit
npm run lint
npm run build
```

## Environment Variables

| Variable | Description | Example |
|---|---|---|
| `API_URL` | Server-only base URL for the Route E-Commerce API | `https://ecommerce.routemisr.com/api/v1` |
| `NEXTAUTH_URL` | Canonical URL of the Next.js application | `http://localhost:3000` |
| `NEXTAUTH_SECRET` | Secret used by NextAuth to sign and encrypt session JWTs | `<random base64 string>` |

## Architecture & Upstream API Notes

- **Server-only API access:** All reads (`src/services/*`) and mutations (`src/actions/*`) run on the server using `apiFetch` (`src/lib/api.ts`), keeping `API_URL` and the upstream `token` header off the client.
- **Session & token lifecycle:** `CredentialsProvider` stores the upstream JWT and its expiration (`exp`) inside NextAuth's encrypted `HttpOnly` cookie. `callbacks.jwt` re-verifies the token against `/auth/verifyToken` every 5 minutes and invalidates the session on expiration or HTTP `401`/`403` responses without disturbing active requests on transient errors.
- **Upstream Route API behaviors handled in code:**
  - Authenticated endpoints expect the JWT in a `token` header rather than `Authorization: Bearer`.
  - `GET /cart` returns HTTP `404` when a user has no active cart; `getCart` maps `404` to an empty cart.
  - `GET /orders/user/:userId` returns an array of orders directly rather than a `{ data }` wrapper.
  - `PUT /users/updateMe` rejects unchanged emails with HTTP `400`, so `updateProfileAction` sends `email` only when modified.
  - `GET /products` caps `limit` at `50`; `getProducts` enforces this cap and falls back to server-side filtering across up to 2 pages when upstream `keyword` or `subcategory[in]` queries return empty/unfiltered results.
  - Stripe checkout (`POST /orders/checkout-session/:cartId?url=<origin>`) redirects back to `/allorders`, which forwards to `/orders?payment=success`.
