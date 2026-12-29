# CSB General Construction

Northern Virginia remodeling portfolio built with Next.js 16, React 19, PostgreSQL and Prisma. The public site includes project galleries, reviews, services, an estimate form and a service-area map.

## Local setup

Use Node 24 and npm. Copy the variables in `.env.example` into a private `.env` without overwriting existing credentials. Use a dedicated local PostgreSQL database. Prisma CLI reads `.env`, so check the target before migrating.

```sh
npm ci
npm run db:deploy
npm run dev
```

Installation generates the Prisma client. Migrations run only when explicitly requested. Without a migrated database, preview mode can display six bundled galleries. Sign-in, reviews, posting and inquiries require the database.

## Test the four sample galleries

Run `npm run dev:samples -- --port 3001` and open [the test portfolio](http://127.0.0.1:3001/work). The command reads `.env` and selects the separate `dsb_preview` schema for Prisma and raw SQL. Regular development and production continue to use their configured database URLs. This is a local preview using the connected Neon database and public Vercel Blob store. The inbox, email settings and Blob store are shared with the project.

The sample setup has already run. On an empty test environment, run `npm run samples:init` to create the preview tables and `npm run samples:seed` to create four sample rows with two synthetic illustrations each. The seed checks for existing sample files, preserves existing rows, and never imports project photos, historical rows or reviews. The drawings are public under `samples/v1/`. Reseeding restores missing sample rows.

## Admin access

Open `/admin` and enter the owner address in `CONTACT_EMAIL` or an address listed in `ADMIN_EMAILS`. Adding an admin does not change who receives project inquiries. Each admin receives their own six-digit code that expires in ten minutes and works in the requesting browser. Five incorrect guesses invalidate the challenge. Wait a minute between requests. The session expires 14 days after sign-in. **Sign out** ends it immediately, and a new sign-in replaces the previous session for that address.

All admins can add, edit, hide or delete projects in `/work` and remove reviews on project pages. Hiding a project removes its listing and public page. Bundled photos and Vercel Blob files have public URLs. Hiding a listing does not revoke those URLs. Homepage and service images are selected separately in the source. Deleting a project also deletes its reviews and files uploaded through the app under `uploads/`. Bundled images and reusable sample drawings remain available.

## Photo gallery

The gallery at `/gallery` shows photos from public Work projects, newest project first, in each project's saved order. Videos are skipped. Select a photo to open the full-screen viewer, then swipe or use the arrow keys to browse.

After signing in, open **Gallery**. Choose **Add photos** to upload images to a published project and its gallery. Choose **Edit gallery** to remove photos from the grid or add them back. These changes leave the original project photos intact. Editing requires the `20261215000000_gallery_exclusions` migration.

## Project reviews

1. Open **Work** and select a published project. Share that page’s URL with the customer. Each published database project has its own **Add Review +** button.
2. Select **Add Review +**, choose 1–5 stars, enter a public name (2–80 characters) and a comment (3–1,500 characters), then select **Post review**. Visitors can post without signing in. Reviews appear immediately and may also appear on the homepage.
3. To moderate, sign in at `/admin` and open the project in the same browser. Under the review, choose **Remove comment** to keep the name and rating, or **Delete review** to remove the entire entry and recalculate the average. Both actions are permanent after confirmation.

To customize the shared form, edit `components/work/forms/ReviewForm.tsx`. The project page passes the project ID through `components/work/review-list.tsx`. Keep field constraints in sync with `lib/validators/review.ts`. The `addReview` action in `actions/review.ts` validates the submission, checks that the project is published, saves the review and updates the rating.

## Contact inquiries

The home and contact pages share one managed Cloudflare Turnstile widget. Set `NEXT_PUBLIC_TURNSTILE_SITE_KEY` before building and store `TURNSTILE_SECRET_KEY` as a sensitive server variable. Set `TURNSTILE_HOSTNAMES` to the comma-separated list of approved frontend hosts for that deployment. Production uses `csbgeneralconstruction.com,www.csbgeneralconstruction.com`. Each request requires a fresh token with the `contact` action and a matching hostname. Missing credentials block delivery. The isolated browser test uses a local test inbox.

Set `CONTACT_FROM_EMAIL` to the verified CSB sender on mail.csbgeneralconstruction.com. The owner in `CONTACT_EMAIL` receives the inquiry. Set `CONTACT_BCC_EMAIL` to send a blind copy of each inquiry to one additional address. This setting has no effect on sign-in emails. Reply goes to the visitor. The sender defaults to `RESEND_FROM_EMAIL` if no separate address is configured. Keep the Resend DKIM and return-path records and the mail subdomain’s DMARC record in Vercel DNS.

## Deployment checklist

1. Back up the target database and inspect `prisma/migrations`. The portfolio migration keeps prior projects and reviews, marks existing entries private and creates the admin and rate-limit tables. No real projects or example data are inserted. Check any existing migrations on the target before running `npm run db:deploy`. Review old entries before publishing them again.
2. Configure `CONTACT_EMAIL`, `RESEND_API_KEY` and a verified `RESEND_FROM_EMAIL`. Set `ADMIN_EMAILS` to a comma-separated list of additional admin addresses if needed. Check delivery with an authorized test. Remove obsolete public password and EmailJS settings from deployment secrets.
3. Connect the project's public Vercel Blob store to the project. Keep `BLOB_READ_WRITE_TOKEN` server-only. The approved hostname lives in `lib/data/blob.json`. The admin form allows 15 photos and videos combined per project, with a 10 MB limit per photo and a 50 MB limit per video. Uploads use short-lived client tokens. The server verifies each upload before saving its URL in Neon. No AWS credentials are required. Existing S3 references are preserved in the database and excluded from rendering.
4. Follow the [local search launch checklist](SEO.md). The canonical domain is `https://csbgeneralconstruction.com`. Vercel production builds enable indexing when the custom domain matches. For other hosts set `SITE_URL` in production before building. Verify the WhatsApp number and public email separately from the private inquiry inbox.
5. Run the checks below, deploy behind HTTPS and verify `/robots.txt`, `/sitemap.xml`, the estimate form and `/admin`. Run `npm start` to serve the production build locally.

## Verification

```sh
npm run lint
npm run typecheck
npm test
npm run build
```

For all integration and browser tests, install Google Chrome and start a dedicated local PostgreSQL database named `dsb_test`. Set `TEST_DATABASE_URL` to its loopback connection string without query parameters. The suite writes test rows and clears rate-limit counters in that database. It uses a local inbox and mocked Blob metadata and deletion responses. No real messages are sent. The production build must exist, and ports 4510 and 54983 must be free.

```sh
DATABASE_URL="$TEST_DATABASE_URL" npm run db:deploy
npm test
npm run test:browser
```

Without `TEST_DATABASE_URL`, database tests are skipped. The read-only browser test expects an existing sample preview on port 4510 in that case.
