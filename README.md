# GadgetsbyTayeJ

A modern, responsive catalog and inquiry website for mobile and laptop electronics and accessories.

## Tech stack

- Next.js (App Router)
- React + TypeScript
- Tailwind CSS
- Framer Motion
- Vercel Neon PostgreSQL + Prisma
- Vercel Blob

## Local development

1. Install dependencies:

```bash
npm install
```

2. Create your environment file:

```bash
cp .env.example .env
```

3. Update `.env` with your Neon, Auth, and Blob credentials.

4. Generate Prisma client and run migrations:

```bash
npm run db:generate
npm run db:migrate
```

5. Seed admin roles and initial owner account:

```bash
npm run db:seed
```

6. Run the app:

```bash
npm run dev
```

3. Open `http://localhost:3000`.

## Quality scripts

```bash
npm run lint
npm run typecheck
npm run build
```

## Environment variables

Use `.env.example` as the template:

- `DATABASE_URL`: Neon PostgreSQL connection string
- `NEXTAUTH_URL`: site URL (`http://localhost:3000` in development)
- `NEXTAUTH_SECRET`: random long secret for session signing
- `ADMIN_SEED_EMAIL`: initial owner/admin email
- `ADMIN_SEED_PASSWORD`: initial owner/admin password
- `BLOB_READ_WRITE_TOKEN`: Vercel Blob token

## Production deployment (Vercel)

1. Create a Neon PostgreSQL database and copy its connection string.
2. Create a Vercel Blob store and copy `BLOB_READ_WRITE_TOKEN`.
3. Set all required environment variables in Vercel project settings.
4. Deploy from the `main` branch.
5. Run migrations and seed against production database:

```bash
npm run db:migrate
npm run db:seed
```
