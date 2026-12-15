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

## Owner access

Open `/admin` and enter the address in `CONTACT_EMAIL`. Only that mailbox can receive codes. Use a private mailbox with a single owner. The six-digit code expires in ten minutes and works in the requesting browser. Five incorrect guesses invalidate the challenge. Wait a minute between requests. The session expires 14 days after sign-in. **Sign out** ends it immediately, and a new sign-in replaces the previous session.

The owner can add, edit, hide or delete projects in `/work` and remove reviews on project pages. Hiding a project removes its listing and public page. Bundled photos and Vercel Blob files have public URLs. Hiding a listing does not revoke those URLs. Homepage and service images are selected separately in the source. Deleting a project also deletes its reviews and files uploaded through the app under `uploads/`. Bundled images and reusable sample drawings remain available.

## Deployment checklist

1. Back up the target database and inspect `prisma/migrations`. The portfolio migration keeps prior projects and reviews, marks existing entries private and creates the admin and rate-limit tables. No real projects or example data are inserted. Check any existing migrations on the target before running `npm run db:deploy`. Review old entries before publishing them again.
2. Configure `CONTACT_EMAIL`, `RESEND_API_KEY` and a verified `RESEND_FROM_EMAIL`. Check delivery to the owner with an authorized test. Remove obsolete public password and EmailJS settings from deployment secrets.
3. Connect the project's public Vercel Blob store to the project. Keep `BLOB_READ_WRITE_TOKEN` server-only. The approved hostname lives in `lib/data/blob.json`. The admin form uploads up to 15 files of 10 MB each with short-lived client tokens. The server verifies each upload before saving its URL in Neon. No AWS credentials are required. Existing S3 references are preserved in the database and excluded from rendering.
4. Replace the three example public settings before building. The site uses these values for canonical links, business data and social previews. Indexing and the sitemap stay disabled while preview values are present. Check the production host, phone, email, service area and media before enabling indexing.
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
