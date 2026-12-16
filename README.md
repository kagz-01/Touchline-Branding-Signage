# Touchline \u2014 Branding & Signage Platform

One Next.js codebase serving three experiences, split by subdomain:

| Domain                        | Experience                                   |
|--------------------------------|-----------------------------------------------|
| `touchlineltd.co.ke`             | Hub \u2014 two doors: Branding & Signage, plus a link to TouchGiftShop |
| `branding.touchlineltd.co.ke`    | Touchline Branding \u2014 merch/apparel/promo sourcing |
| `signage.touchlineltd.co.ke`     | Touchline Signage \u2014 signage design, fabrication & install |

No visitor-facing redirects happen \u2014 `middleware.ts` reads the hostname on
every request and resolves it to a brand, then the rest of the app renders
shared components (`Hero`, `ServicesGrid`, `PortfolioGallery`, `BookingForm`...)
themed against that brand's config in `config/brands.ts`. Add a third brand
the same way if you ever need one \u2014 new entry in `config/brands.ts`, new
color block in `app/globals.css`, new subdomain check in `lib/brand.ts`.

## What's built

- Home, Services, Portfolio and Book (quote / site-visit) pages for both brands
- Brand-aware header, footer, and mobile bottom nav (same PWA pattern as
  your other Touchline apps \u2014 installable via "Add to Home Screen")
- Cross-sell banner on every brand page linking to the other vertical
- Footer link out to TouchGiftShop on every page
- `/api/leads` \u2014 delivers quote/site-visit requests to TouchDesk through its
  authenticated server-to-server intake API, then best-effort mirrors them to
  the website's Supabase admin queue when configured
- Spam protection on the booking form: an invisible honeypot field, a
  minimum-fill-time check, and a basic per-IP rate limit \u2014 all silent to
  real visitors (see `app/api/leads/route.ts` and `components/BookingForm.tsx`)
- Dynamic per-brand PWA manifest (`app/manifest.ts`) \u2014 correct name, theme
  color and icon set depending on which subdomain installed it
- Distinct visual identity per brand from day one (see "Design" below), not
  just a color swap \u2014 ready for your real logos to drop straight in
- **Admin leads dashboard** (`/admin`) \u2014 Google sign-in gated by an email
  allowlist, lists every submitted enquiry, lets you change its status
  (new/contacted/converted/closed), and has a **"Convert to Task"** button
  that creates a real task on your inventory-platform deployment via a
  server-to-server integration \u2014 closing the loop from public enquiry to
  internal fulfilment (see "Admin dashboard" and "Sourcing-platform hand-off"
  below)
- SEO/social: per-brand `<title>`/description, Open Graph + Twitter card
  metadata, a dynamically generated OG share image per brand
  (`app/opengraph-image.tsx`), `robots.ts`, a brand-aware `sitemap.ts`, and
  `LocalBusiness` JSON-LD structured data on each brand's homepage
- Placeholder PWA icons already generated in `public/icons/` (a simple
  brand-colored monogram) so installs/OG previews look intentional even
  before real logo files exist \u2014 see `scripts/generate-icons.js`

## Admin dashboard (`/admin`)

A lightweight internal tool for reviewing what the public site collects \u2014
deliberately simpler than inventory-platform's full org/invite system, since
it's just "can this Google account see enquiries," not a multi-tenant app:

- Sign-in is Google OAuth, same as your other Touchline apps, but access is
  granted to addresses in the comma-separated `ADMIN_EMAILS` allowlist \u2014
  no invite flow to run first. Add or remove an admin by editing that env var
  and redeploying. An optional `ADMIN_PASSWORD` enables the separate admin
  credentials form.
- Server-side authorization protects the admin pages and `/api/admin/*`
  endpoints. A regular signed-in customer cannot access staff data or actions.
- `/admin/leads` lists every submission across both brands, filterable by
  brand and status, with an inline status dropdown per row.
- `robots.ts` disallows `/admin` from being indexed on every brand.

## Customer accounts

Customers can sign in from the Hub, Branding, or Signage and return to the
matching division. Their account shows their profile, quote and service
requests, shared documents, and project links. Branding and Signage keep
division-specific entry points while the Hub remains the place to explore all
four Touchline destinations.

Customer sign-in supports Google and verified email/password accounts.
Password registration and recovery require the SMTP settings in `.env.local`.
The complete, rerunnable database definition is `db/schema.sql`; it includes
the catalog, leads, portfolio, and customer account tables. Apply it through
the Supabase SQL editor or `node scripts/apply-migration.js` with a direct
database URL configured. The numbered files in `supabase/migrations/` preserve
the earlier incremental migration history.
The profile page stores personal and business contact details, plus a preferred
follow-up method; that preference guides staff and does not enable automatic
email or WhatsApp notifications.

## Sourcing-platform hand-off

Clicking **"Convert to Task"** on a lead calls a new endpoint on your
inventory-platform deployment (`POST /api/integrations/leads`, added there
alongside this update) using a shared-secret header \u2014 not a user session,
since this is server-to-server. That endpoint:

- Creates a `SourcingTask` in your inventory-platform workspace, titled from
  the enquiry, with the full contact details preserved as a task comment
  so nothing is lost even though there's no separate "lead" concept over there
- Sets `brandingRequired` based on which brand the enquiry came from
  (Branding \u2192 true, Signage \u2192 false, since signage work is fabrication,
  not a branding pass on top of blank stock)
- Attaches every converted task to one placeholder catalogue material
  (`"Website Enquiry (unclassified)"`) rather than inventing a new Material
  per enquiry, which would otherwise pollute the real materials catalogue \u2014
  the admin re-points it at a real catalogue item once they've reviewed it

This is intentionally a **manual, admin-triggered** conversion rather than
automatic on every submission \u2014 that keeps spam or junk enquiries from ever
reaching the sourcing board as real tasks.

To wire this up:
1. In inventory-platform's `.env`, set `INTEGRATION_API_KEY` (generate with
   `openssl rand -base64 32`) and `INTEGRATION_ORG_ID` (your organization's id).
2. In this app's `.env.local`, set the same `INTEGRATION_API_KEY`, plus
   `INVENTORY_PLATFORM_URL` pointing at that deployment.
3. Redeploy both. The "Convert to Task" button will start working; before
   that it returns a clear "not configured yet" error instead of failing silently.



## Getting started locally

```bash
npm install
cp .env.example .env.local   # fill in Supabase keys when you have them
npm run dev
```

You won't have real subdomains on `localhost`, so force a brand with a query
param or env var:

- `http://localhost:3000/?brand=branding`
- `http://localhost:3000/?brand=signage`
- `http://localhost:3000/?brand=hub` (or just `/`)
- Or set `NEXT_PUBLIC_DEV_BRAND=branding` in `.env.local` to default to one
  brand for your whole dev session.

## Connecting your real logos

Placeholder wordmarks live in `components/Logo.tsx`. Since you already have
separate branding/signage logos, swap the two `branding` and `signage`
branches for `<img src="/logos/branding.svg" ... />` and
`/logos/signage.svg` \u2014 no other file needs to change.

## Deploying (Vercel + subdomains)

1. Push this repo, import it into Vercel as one project.
2. In Vercel \u2192 Settings \u2192 Domains, add all three:
   `touchlineltd.co.ke`, `branding.touchlineltd.co.ke`, `signage.touchlineltd.co.ke`
   \u2014 all pointing at the same deployment. `middleware.ts` handles the split,
   no separate Vercel projects needed.
3. Point your DNS (A/CNAME per Vercel's instructions) for all three at Vercel.
4. Add the environment variables from `.env.example` in Vercel \u2192 Settings \u2192
   Environment Variables.

## Delivering website requests to TouchDesk

Public quote forms and signed-in customer requests are sent to the
authenticated `POST /api/public/request` endpoint. TouchDesk assigns the
workspace from the token; the website never supplies or guesses a company ID.
The TouchDesk request is canonical. The website's Supabase `requests`/`leads`
tables are only best-effort admin mirrors, while `client_requests` keeps the
customer portal's own request history.

1. In TouchDesk, open **Website Request Integration** as the Boss and copy the
   intake token. This token is secret and must stay server-side.
2. Set `TOUCHDESK_PUBLIC_REQUEST_TOKEN` in the website's Vercel **Production**
   environment. The production URL defaults to
   `https://desk.touchlineltd.co.ke/api/public/request`; set
   `TOUCHDESK_PUBLIC_REQUEST_URL` only when using a different trusted endpoint.
3. For local development, set both variables to a non-production TouchDesk
   instance. The app deliberately refuses to use the production default from
   development, to avoid sending test requests to the live desk.
4. Deploy the website and submit a controlled test request against a
   non-production TouchDesk workspace before enabling the integration for
   customers. Do not put the token in a `NEXT_PUBLIC_` variable.

Configure Supabase separately if the website's admin queue and customer
request history are needed. Apply `db/schema.sql` and set
`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and
`SUPABASE_SERVICE_ROLE_KEY`. A missing Supabase mirror does not redirect or
discard a request that TouchDesk has accepted.

## Design

Each brand has its own token system in `app/globals.css` (`[data-brand='branding']`
/ `[data-brand='signage']`), grounded in its own world rather than a plain
color swap:

- **Branding** \u2014 ink-plum background, citrus accent, poster/screen-print feel.
  Signature: a small stack of rotated "stamped" product tags in the hero.
- **Signage** \u2014 graphite background, LED-cyan accent, fabrication/spec-sheet
  feel (monospace labels). Signature: a flickering LED-glow headline treatment.
- **Hub** \u2014 neutral dark background with both accent colors present, signalling
  "two doors, one company" before the visitor picks a side.

## Not yet wired up (intentionally left for you)

- Real logo files (`public/icons/README.md` lists exactly what's needed) \u2014
  placeholder monogram icons are already in place so nothing is broken/missing
  in the meantime, see `scripts/generate-icons.js`
- Real project photography in the portfolio gallery (currently placeholder tiles)
- Supabase project/keys (optional for TouchDesk delivery; required for website
  admin mirrors and customer portal history)
- Google OAuth credentials + `ADMIN_EMAILS` for the `/admin` dashboard (works
  without them \u2014 sign-in will just fail with a clear error until configured)
- `INTEGRATION_API_KEY` / `INVENTORY_PLATFORM_URL` for the "Convert to Task"
  hand-off to inventory-platform (returns a clear "not configured" error
  until set, rather than failing silently)
- SMS/WhatsApp notification on new lead (easy to add inside `app/api/leads/route.ts`
  once you pick a provider)
