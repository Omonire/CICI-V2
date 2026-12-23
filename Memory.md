<div align="center">

# Cici-Gyde Medical Centre
### System Memory & Knowledge Brief

**A premium internal reference for the Cici-Gyde Hospital Management System**  
*Benin City, Edo State, Nigeria*

---
`Prepared for project continuity` · `Confidential working note` · `Last updated: 2026-03-11`

</div>

---

## 1. Executive Summary

**Cici-Gyde Medical Centre HMS** is a comprehensive, production-oriented hospital management system designed to run day-to-day clinical and administrative operations end to end. The platform covers the full patient journey — from registration and triage to consultation, diagnostics, billing, pharmacy, admission, and discharge — with role-based access control, workflow/state-machine enforcement, auditability, and deployment support for both local and hosted environments.

At its core, the system is built to bring order, traceability, and speed to hospital operations while keeping staff workflows clear and accountable.

---

## 2. What the System Is About

| Dimension | Details |
|---|---|
| **Product** | Hospital Management System (HMS) |
| **Organization** | Cici-Gyde Medical Centre |
| **Location** | Benin City, Edo State, Nigeria |
| **Primary Goal** | Digitize and coordinate hospital operations across clinical, billing, and administrative departments |
| **Design Focus** | Clear workflows, role-based access, audit trail, reliable records, practical deployment |

### Core Value
- **Single source of truth** for patient and visit records
- **Structured handoffs** between departments (records → nursing → doctor → lab/pharmacy/cashier)
- **Operational control** through permissions, queues, statuses, and audit logs
- **Deployment flexibility** (local/on-premise and cloud-hosted setups)

---

## 3. Core Modules & Capabilities

### Clinical & Patient Operations
- **Patient Management** — registration, demographics, medical history, patient IDs (`CGMC-XXXXXX`)
- **Visits & Queue System** — department queues for records, nursing, doctor, pharmacy, lab, cashier
- **Nursing** — vitals recording, admission requests, room assignment, inpatient care
- **Doctor Consultation** — consultation flow, diagnoses, prescriptions, lab orders
- **Encounters** — clinical encounter tracking and completion
- **Laboratory** — test ordering, sample collection, result recording, verification
- **Pharmacy** — prescription dispensing, medicine catalog, stock management
- **Admissions** — ward/room/bed hierarchy, admission pipeline, transfers, discharge workflow

### Administrative & Business Operations
- **Billing & Invoicing** — service catalog, invoice creation, multi-method payments (Cash, POS, Transfer)
- **Inventory** — stock movements, low-stock alerts, expiry tracking
- **Duty Roster** — staff shifts and scheduling
- **Documents** — uploads and patient document records
- **Notifications** — in-app notifications and unread counts
- **Audit Logging** — full audit trail with before/after snapshots
- **Reports** — revenue, patient demographics, appointments, clinical reporting

---

## 4. End-to-End Patient Flow

```text
Patient Registration
        ↓
Visit Created (Queue: Records)
        ↓
Vitals Captured (Nursing)
        ↓
Doctor Consultation
        ↓
Prescription / Lab Investigation (if needed)
        ↓
Payment (Cashier/Billing)
        ↓
Dispensing (Pharmacy) / Results (Lab)
        ↓
Completion / Discharge
```

### Admission Pipeline
```text
Doctor Admission Request
        ↓
Room Pending → Nurse Assigns Room
        ↓
Payment Pending → Cashier Confirms Payment
        ↓
Active Admission
        ↓
Doctor Requests Discharge
        ↓
Discharged
```

---

## 5. Workflow / State-Machine Model

The system uses explicit status transitions (workflow engine) to prevent invalid jumps and keep operations consistent.

| Entity | Representative States |
|---|---|
| **Visit** | `registered → checked_in → vitals_completed → ready_for_doctor → in_consultation → completed` (or `cancelled`) |
| **Appointment** | `scheduled → checked_in → in_consultation → completed` |
| **Prescription** | `pending → paid → ready_for_dispensing → dispensed` |
| **Investigation** | `pending → paid → in_progress → sample_collected → result_recorded → verified` |
| **Admission** | `requested → room_pending → room_selected → payment_pending → payment_confirmed → active → discharge_requested → discharged` |
| **Encounter** | `in_progress → completed` |
| **Invoice** | `pending → partially_paid → paid` |
| **Bed** | `available → reserved → occupied → maintenance` |

---

## 6. Roles & Access (Observed)

The system is role-driven with granular permissions (RBAC). Documented roles include:

- **Super Admin / Admin**
- **Doctor**
- **Nurse**
- **Pharmacist**
- **Lab Scientist**
- **Receptionist**
- **Cashier**
- **Records Officer**

> The v2 plan also references a separate **Backup Admin** role for backup/restore/rewind operations (operational safety separation).

---

## 7. Technology Landscape (As Observed in Repository)

This repository contained multiple implementations/iterations of the system. Below is the high-level map.

### A) v1 (Documented Primary Stack)
- **Backend:** Python 3.10+, Flask 3.1, SQLAlchemy 2.0, Flask-Migrate
- **Auth/Security:** Flask-JWT-Extended, Flask-CORS, Flask-Limiter
- **Database:** PostgreSQL (production) / SQLite (development)
- **Frontend:** Vanilla JS SPA (role-based pages), CSS design system, Material Symbols
- **API style:** `/api/v1/...` (125+ endpoints documented)
- **Deployment:** Render (API + PostgreSQL) + Vercel (frontend), or on-premise/LAN

### B) v2 (Rebuild Direction, per plan)
- **Backend:** FastAPI (`/api/v2`), structured response envelope, stronger feedback/validation
- **Workers:** sync/backup workers
- **Frontend:** React 19 + Vite 8 + Tailwind (webapp)
- **Ops focus:** two-site setup (local + online), backup/restore/rewind (`.cgbackup`, AES-256-GCM), sync controls
- **Testing:** pytest/vitest/build checks documented in plan

### C) Other Components Present in Repo
- **TypeScript/Express + Prisma server** (`server/`) — separate API implementation
- **Serverless entrypoints** (`api/index.py`, `api/index.ts`)
- **Deployment/config files** (`render.yaml`, `vercel.json`, GitHub workflow)
- **Docs folder** with phase plans, architecture, deployment, legal drafts, etc.

---

## 8. Repository Structure Snapshot (Observed Top-Level)

```text
CICI/
├─ .github/                  # workflows (incl. keep-alive)
├─ api/                      # serverless API entrypoints (py/ts)
├─ backend/                  # Flask v1 backend
├─ docs/                     # phase docs, plans, legal, runbooks
├─ Folder_Strucure_Inspo/    # structure inspiration/reference folder (kept)
├─ frontend/                 # v1 vanilla JS SPA frontend
├─ repo-hospital/            # v2 workspace (v2 api + webapp + notes)
├─ server/                   # Express/TypeScript + Prisma API
├─ tools/                    # utility tools/scripts
├─ uploads/                  # upload storage area
├─ webapp/                   # React/Vite frontend (another webapp copy)
├─ README.md                 # v1 overview & quick start
├─ ARCHITECTURE.md           # v1 architecture
├─ DEPLOYMENT.md             # deployment guide
├─ plan.md                   # v2 handover/plan/status
├─ run.py / seed.py          # v1 run/seed scripts
├─ requirements.txt          # Python dependencies (v1)
├─ render.yaml / vercel.json # deployment configs
└─ Memory.md                 # this premium knowledge brief
```

---

## 9. Local Setup Notes (v1 Quick Reference)

> These are reference notes from the repository docs; use the version-appropriate setup for the stack you choose.

### v1 (Flask) Quick Start (from README)
- Create venv and install `requirements.txt`
- Configure `.env` (or env vars)
- Seed DB (`python seed.py`)
- Run app (`python run.py`)
- Default local URL: `http://localhost:1122`

### Demo Credentials (Development Only)
Documented test accounts exist for admin/doctor/nurse/pharmacist/lab/reception/cashier/records (development environment).  
**Important:** change/remove demo credentials before any real deployment.

---

## 10. Deployment & Operations Snapshot

- **Production (documented v1 path):** split deployment — frontend on Vercel, API + PostgreSQL on Render
- **Local/on-premise option:** single-origin local server deployment (LAN) documented
- **Health endpoint (v1):** `/api/v1/health`
- **v2 plan direction:** local + online sites with sync/backup/restore/rewind workflows and runbooks

---

## 11. Key Risks / Handover Notes (Important)

- The repository contains **multiple generations/implementations** (v1 Flask, v2 FastAPI/React, Express/Prisma). Confirm the target version before making changes.
- `plan.md` contains a detailed v2 handover with what is done vs. not verified — treat unverified items as unverified.
- Some v2 operational features (real deployment, restore/rewind on online target, etc.) were documented as **not fully verified** in the plan.
- Secrets/credentials should be managed securely; do not reuse demo secrets in production.

---

## 12. Recommended Next Read (If Work Resumes)

1. `README.md` — product overview and v1 setup
2. `ARCHITECTURE.md` — system design and flow
3. `plan.md` — v2 handover, status, and cautions
4. `docs/phase-status.md` and deployment/runbook docs (for v2 ops context)

---

<div align="center">

**End of Memory Brief**  
*This document is intended as a clean handoff snapshot for quick orientation.*

</div>
