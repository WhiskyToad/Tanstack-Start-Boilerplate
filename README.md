# TanStarter SaaS

A production-minded TanStack Start boilerplate with portable PostgreSQL, Better Auth, Drizzle, and a curated shadcn/Base UI product system.

Supabase is not required. Use local PostgreSQL, Neon, Supabase strictly as a Postgres host, or any provider that supplies a pooled `DATABASE_URL`.

## What is included

- React 19.2 and TanStack Start, Router, Query, and Form
- Better Auth with email/password, verification, password reset, and optional Google/GitHub OAuth
- Drizzle ORM and generated PostgreSQL migrations
- Resend email delivery with a safe development preview logger
- Responsive SaaS shell, light/dark/system themes, and accessible Base UI components
- An owner-isolated Tasks feature with search, filters, CRUD, optimistic updates, rollback, and toasts
- Vercel Node 24 output through Nitro, while remaining usable on other Node hosts
- Vitest unit, component, and optional PostgreSQL integration tests (no browser automation suite)

## Local setup

Requirements: Node 24, npm, and Docker (or an existing PostgreSQL 17-compatible database).

```bash
npm ci
cp .env.example .env
docker compose up -d
npm run db:migrate
npm run db:seed
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The optional seed account is `demo@example.com` with password `demo-password`; never use these credentials in production.

## Environment

Start from `.env.example`.

- `DATABASE_URL`: pooled PostgreSQL connection string
- `BETTER_AUTH_URL`: canonical application URL, such as `http://localhost:3000`
- `BETTER_AUTH_SECRET`: a random secret of at least 32 characters
- `RESEND_API_KEY`: required in production when password authentication is enabled
- `EMAIL_FROM`: verified Resend sender
- `GITHUB_CLIENT_ID` / `GITHUB_CLIENT_SECRET`: optional; both must be present to show GitHub sign-in
- `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET`: optional; both must be present to show Google sign-in
- `VITE_APP_NAME`: safe, browser-visible application name

In development, authentication emails are logged on the server with their preview URL. In production, startup fails clearly if Resend is not configured.

## Database workflow

```bash
npm run db:generate  # generate a migration after schema changes
npm run db:migrate   # apply committed migrations
npm run db:seed      # add the optional local demo account/data
npm run db:studio    # inspect data with Drizzle Studio
```

The schema lives in `src/lib/server/db/schema.ts`; migrations live in `drizzle/`. Task mutations validate payloads with Zod and always scope reads and writes to the authenticated owner.

## OAuth and email

Create OAuth applications with these callback URLs:

- GitHub: `<BETTER_AUTH_URL>/api/auth/callback/github`
- Google: `<BETTER_AUTH_URL>/api/auth/callback/google`

For Resend, verify your sending domain and set `EMAIL_FROM` to an address on that domain. Verification and reset messages are rendered from `src/lib/server/email.tsx`.

## Deploy to Vercel

1. Create a PostgreSQL database with a pooled connection string.
2. Add the environment variables above to the Vercel project.
3. Apply migrations to production with `npm run db:migrate` from a trusted deployment step.
4. Deploy. `npm run vercel-build` produces `.vercel/output` for Node 24.

The database pool is registered with Vercel for safe cleanup. No proprietary Vercel database product is required.

For another Node host, use `npm run build:node` and then `npm start`. Database and authentication code do not depend on Vercel.

## Quality commands

```bash
npm run typecheck
npm run lint
npm run format:check
npm run test
npm run test:integration  # runs when TEST_DATABASE_URL is set
npm run build
npm run check
```

GitHub Actions runs clean installation, migrations against PostgreSQL 17, type checking, linting, formatting, tests, and the production build.

## Adding UI

The starter intentionally ships a focused component set. Add individual current shadcn components as needed:

```bash
npm run ui -- add calendar
```

Keep additions product-led rather than turning the repository into a kitchen-sink catalogue.
