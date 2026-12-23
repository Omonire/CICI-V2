# Cici-Gyde Medical Centre — Hospital Management System

A hospital operations console built from the ExamFlow inspo design system and monorepo structure, using the same stack.

**Stack:** Next.js 14 (App Router) + React 18 + TypeScript + Tailwind + GSAP/Recharts on the frontend; Express 4 + TypeORM + JWT (httpOnly cookie) + Zod on the backend; SQLite for local development / PostgreSQL for production.

## Quick start (Windows / local dev)

```powershell
npm install
npm run seed
npm run dev
```

- Web console: `http://localhost:3000`
- API: `http://localhost:4000` (proxied at `/api/*` by Next.js)
- Health: `http://localhost:4000/api/health`

Or run everything on one port:

```powershell
npm install
npm run build
npm run start
```

## Demo staff accounts (development only)

| Role | Email | Password |
|---|---|---|
| Super Admin | `admin@cici-gyde.test` | `Admin123!` |
| Doctor | `doctor@cici-gyde.test` | `Doctor123!` |
| Nurse | `nurse@cici-gyde.test` | `Nurse123!` |
| Pharmacist | `pharmacist@cici-gyde.test` | `Pharm123!` |
| Lab Scientist | `lab@cici-gyde.test` | `Lab123!` |
| Receptionist | `reception@cici-gyde.test` | `Recep123!` |
| Cashier | `cashier@cici-gyde.test` | `Cashier123!` |
| Records Officer | `records@cici-gyde.test` | `Records123!` |

Change or remove demo accounts before any real deployment.

## Project structure

```text
app/
  layout.tsx             # Root providers, local fonts, metadata
  page.tsx               # Redirects to /dashboard
  login/                 # Sign-in page + AuthProvider layout
  (dashboard)/
    layout.tsx           # Theme + Auth + AppShell + ErrorBoundary
    dashboard/page.tsx   # Operations overview
    modules/[slug]/      # Hospital module blueprints
components/
  ui/                    # Design-system primitives (inspo)
  auth/auth-context.tsx  # Cookie-session auth context
  dashboard/app-shell.tsx# Role-gated sidebar, header, quick search
  theme-provider.tsx / theme-toggle.tsx / branding-provider.tsx
lib/
  api.ts / types.ts / navigation.ts / use-api.ts / format.ts / utils.ts
backend/src/
  config/                # env + TypeORM data source
  entities/              # User, ActivityLog
  middleware/            # auth, role, validate, error
  routes/ controllers/ services/ schemas/ utils/
Folder_Strucure_Inspo/   # Original inspo reference (untouched)
Memory.md                # System knowledge brief
```

## Implemented so far (Phase: Auth & AppShell)
- Cookie-based JWT login/logout/session (`/api/auth/login`, `/api/auth/me`, `/api/auth/logout`)
- Seeded demo staff accounts for all 8 roles + Super Admin
- Role-gated sidebar navigation and module blueprints
- Premium inspo design system with light / dark / purple themes
- Dashboard overview with active staff and recent activity log

Next step: implement the core hospital modules (Patients + Visits/Queue first).
