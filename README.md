# CoachingOS (কোচিংওএস)

**Bangla-first, mobile-first multi-tenant SaaS for small coaching centers and private batch tutors in Bangladesh.**

Live deployment: https://coaching-os-pi.vercel.app

---

## What It Solves

Small coaching centers and private tutors in Bangladesh still track daily attendance, exam marks, and monthly tuition fees in paper registers—leaving parents in the dark until end-of-term. **CoachingOS** replaces paper notebooks with a fast, touch-friendly Bangla web app across three distinct roles:

- **Admin / Owner (`/admin`):** Guided Day-1 setup checklist, classes & batches, teachers, student directory & search, guardian linking, 1-tap attendance oversight, exams & publish gate, monthly tuition fee tracking with confirmation & audit history, and 1-click JSON data export.
- **Teacher (`/teacher`):** Scoped strictly to assigned batches—default-present 1-tap attendance with 2-step confirmation, same-day edit window, exam mark entry, and guardian-visible teacher comments.
- **Guardian (`/guardian`):** Multi-child switcher, daily attendance history, published-only exam results, monthly fee status, and print/Save-as-PDF monthly progress reports.

---

## Architecture

```text
Browser (Mobile-First Bangla UI, Noto Sans Bengali)
        │
        ▼
Next.js 15 App Router (Server Components + Server Actions)
        │
        ├── src/actions/   → Zod validation, auth guards, transactions, error handling
        ├── src/services/  → Center-scoped PostgreSQL queries (strict tenant isolation)
        ├── src/lib/       → Pure domain logic (scrypt, sessions, Dhaka dates, scoring, Bangla utils)
        └── src/db/        → Drizzle ORM + PostgreSQL (Neon / standard Postgres)
```

---

## Key Security & Engineering Decisions

- **Authentication & Sessions:** Password hashing with Node `crypto.scrypt` + `timingSafeEqual`; 32-byte random session tokens stored as SHA-256 hashes in PostgreSQL; `HttpOnly`, `Secure`, `SameSite=Lax` cookies; `React.cache()` single-query session resolution; automatic revocation of all other sessions on password change or admin reset.
- **Serverless-Safe Rate Limiting:** Atomic PostgreSQL `INSERT ... ON CONFLICT DO UPDATE` counters (`rate_limits`) shared across all Vercel instances, with both per-account and global per-IP caps.
- **Multi-Tenant Isolation & Data Integrity:** Strict `center_id` scoping on every service query, partial unique indexes (`WHERE deleted_at IS NULL`), PostgreSQL `CHECK` constraints, soft deletes, atomic single-use invite redemption, and immutable audit trails (`attendance_history`, `student_fee_history`).
- **Encrypted Daily Backups:** GitHub Actions streams `pg_dump | gzip | gpg --symmetric --cipher-algo AES256` (fail-closed if passphrase is missing; plaintext never touches disk).
- **CI Verification Gate:** Every push/PR runs Drizzle migrations against a real `postgres:16-alpine` service container, TypeScript (`tsc --noEmit`), ESLint, unit tests + live-DB multi-tenant security integration tests (`Vitest`), and `next build`.
- **Hardened HTTP Headers:** `Content-Security-Policy`, `Strict-Transport-Security`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, and `noindex` on private/auth routes.

---

## Tech Stack

- **Framework:** Next.js 15 (App Router, React 19, TypeScript)
- **Styling:** Tailwind CSS v4, Lucide Icons, `Noto Sans Bengali`
- **Database:** PostgreSQL (Neon) + Drizzle ORM
- **Validation & Testing:** Zod, Vitest (unit + live PostgreSQL security integration tests)
- **Ops:** Vercel (`sin1`), GitHub Actions CI + Encrypted Daily Backups, `/api/health`

---

## Local Development

```bash
# 1. Install dependencies
npm ci

# 2. Configure environment variables
cp .env.example .env.local
# Fill in DATABASE_URL, SESSION_SECRET, PLATFORM_ADMIN_KEY

# 3. Apply database migrations
npm run db:migrate

# 4. Run development server
npm run dev
```

### Verification Commands

```bash
npm run typecheck   # TypeScript strict check
npm run lint        # ESLint
npm test            # Vitest suite (set RUN_LIVE_DB_TESTS=1 to include live DB security tests)
npm run build       # Production Next.js build
```

---

## License

Copyright © 2026 Ashikur Rahman. All rights reserved. See [LICENSE](./LICENSE).
