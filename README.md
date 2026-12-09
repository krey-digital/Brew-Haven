# Brew Haven

A full-stack cafe website built with **Next.js** and **Convex** (serverless database).
Design, copy and layout follow the Brew Haven project deck (cream and espresso palette, Playfair Display + DM Sans, orange accents), with GSAP scroll animation.

## First-time setup

You need Node.js 20 or newer and a free account at https://convex.dev (the first command lets you sign in with GitHub).

```bash
npm install

# 1. Create your Convex project. Sign in when asked, then leave this running.
npx convex dev

# 2. In a second terminal: create your secrets and give the database its password
npm run setup

# 3. Start the website (second terminal)
npm run dev
```

Open http://localhost:3000. The starter menu is added automatically the first time the site loads.

Admin panel: http://localhost:3000/admin
The email and password are in `.env.local` (`ADMIN_EMAIL`, `ADMIN_PASSWORD`). Change them in that file **before your first sign-in**, because the admin account is created from them the first time you log in. To change the password later, delete the row in the `admins` table in the Convex dashboard, update `.env.local`, restart `npm run dev` and sign in again.

Next time you work on the project, you only need two terminals: `npx convex dev` and `npm run dev`.

## How the database is wired

Convex functions live in the `convex/` folder and run on Convex's servers. Your Next.js server calls them (`src/lib/data.ts`).

Because a Convex deployment URL is public, **every function requires a `BACKEND_SECRET`** that only your Next.js server knows (`convex/guard.ts`). Without it, nobody can read or change your data directly. `npm run setup` creates the secret, saves it in `.env.local` and sets the same value on your Convex deployment.

Admin login, form checks and login rate limiting stay in the Next.js API routes, as before.

See and edit your data any time in the Convex dashboard: run `npx convex dashboard`.

## What is inside

| Part | Where |
|---|---|
| Home page sections (hero, best sellers, menu, gallery, contact) | `src/components/` |
| Cart, checkout, order confirmation | `src/app/(site)/cart`, `src/app/(site)/order/[token]` |
| Admin login and dashboard (orders, menu, customers, messages) | `src/app/admin`, `src/components/admin` |
| Website API routes | `src/app/api` |
| Database tables | `convex/schema.ts` |
| Database functions | `convex/menu.ts`, `orders.ts`, `customers.ts`, `messages.ts`, `admins.ts` |
| Starter menu | `convex/seedData.ts` |
| Cafe address, hours, phone | `src/lib/site.ts` |
| Colors and styles | `src/app/globals.css` (tokens at the top) |

## The GSAP scroll animation

- **Hero** (`Hero.tsx`): headline rises out of masks, photo opens, then text, photo and circle drift at different speeds as you scroll away.
- **Best sellers** (`BestSellers.tsx`): the section pins and the cards travel sideways as you scroll down. Phones get a normal swipe row instead.
- **Menu** (`Menu.tsx`): cards arrive in groups, and the category filter re-flows the cards with GSAP Flip.
- **Gallery** (`Gallery.tsx`): three columns scroll at different speeds and each photo settles from a zoomed crop.
- **Add to cart** (`AddButton.tsx`): the item flies into the cart button.
- Lenis provides smooth scrolling (`SmoothScroll.tsx`). Everything respects "reduce motion" settings.

## Things to know

- **Checkout is a demo.** Orders are saved with a `DEMO-` payment reference and no money moves. Connect Razorpay or another gateway when you are ready.
- **Prices are checked on the server.** The browser only sends item ids and quantities.
- **Placeholder content:** only six menu items (and their prices) come from the deck. The other items, the address, hours and phone are placeholders. Edit the menu in the admin panel and the rest in `src/lib/site.ts`.
- **Photos** come from the deck. The hero and two gallery photos were cropped from screenshots, so they are small. Replace the files in `public/images/` with sharper ones using the same names.
- **The starter menu is added once.** If you later delete every item, it will not come back.
- Customers are identified by phone number. Order codes (BH-1001, BH-1002, ...) come from a counter in Convex.
- The admin login is rate limited in memory, which resets when the server restarts.

## Putting it online later

1. Deploy the Convex functions to production: `npx convex deploy`
2. Set the secret on production: `npx convex env set BACKEND_SECRET <your-secret> --prod`
3. On your web host (Vercel, Netlify, Render and so on) set these environment variables: `NEXT_PUBLIC_CONVEX_URL` (your production URL, shown by the Convex dashboard), `BACKEND_SECRET`, `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`.

Unlike the SQLite version, this works on Vercel, because the data lives in Convex and not in a file.
