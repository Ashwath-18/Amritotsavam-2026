# Amritotsavam 2026 — Cultural Fest Portal

Full-stack Next.js 15 portal for **Amritotsavam** (Amrita Vishwa Vidyapeetham, Coimbatore), supporting both **Students** and **Fest Admins** from one unified deployment on free-tier infrastructure.

## Features
- **Login-First Role-Based Access**: Opens on `/login`, authenticates via signed HS256 JWT HTTP-only cookies, and routes users into Student or Admin controls.
- **Home Live Updates Hub (`/`)**: Auto-refreshing (25s) live news & announcements feed (pin, edit, delete for admins) plus Upcoming, Ongoing, and Completed event highlights.
- **Events Card Grid & Pop-up Boxes (`/events`)**: Searchable/filterable event boxes styled with crimson progress bars, category/status pills, poster banners, and pop-up modals for full details, solo/team registration, and instant admin status/edit/Excel controls.
- **Schedule & Venues (`/schedule`)**: Day-by-day timeline grouped by date with campus venue filtering.
- **Automatic Confirmation Emails**: Sends styled HTML registration confirmations to the student's login email via SMTP (`nodemailer`) when configured.
- **Per-Event & Master Excel Export (`.xlsx`)**: Admins can export formatted `.xlsx` participant sheets (with frozen headers, auto-filters, team roster rows, and headcount summary) per event or all events combined via `exceljs`.
- **Admin Registrations & Live Updates Studio**: Expandable team rosters, one-click registration removal, full edit/pin/delete for live updates, and user role/status controls.
- **Direct Image Uploads**: Upload event posters & update photos to **Supabase Storage** (or `public/uploads` in local development).
- **Student Profile & QR Pass (`/profile`)**: Personal fest QR pass, editable contact details, registered events list, and registration cancellation (while event is `OPEN`).
- **Results & Department Leaderboard (`/results`)**: Live department points standings and event winners with optional remarks.

## Quick Start (Local Development)

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Without Supabase keys, local dev automatically uses a seeded JSON store (`data/local-db.json`):
- **Admin Demo**: `admin@amritotsavam.edu` / `Admin@2026`
- **Student Demo**: `student@cb.students.amrita.edu` / `Student@2026`

## Cloud Production Setup (100% Free Tier: Vercel + Supabase + Gmail SMTP)

1. **Supabase (Database + Image Storage)**:
   - Create a free project on [supabase.com](https://supabase.com).
   - Open **SQL Editor** and run [`supabase/schema.sql`](./supabase/schema.sql) (enables RLS, creates all tables & indexes, seeds the default admin account, starter events, and creates the `amritotsavam-media` public bucket).
   - Immediately log in as Admin and change the default password / create your real committee admin account.
   - Copy your Project URL and `service_role` key into `.env.local` / Vercel Environment Variables:
     - `NEXT_PUBLIC_SUPABASE_URL`
     - `SUPABASE_SERVICE_ROLE_KEY`
     - `SUPABASE_STORAGE_BUCKET=amritotsavam-media`
2. **Confirmation Emails (Free Gmail SMTP)**:
   - Enable 2-Step Verification on your fest Gmail account and generate an **App Password**.
   - Set `SMTP_HOST=smtp.gmail.com`, `SMTP_PORT=587`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`.
3. **Deploy on Vercel**:
   - Push this repo to GitHub.
   - Import the repo in [vercel.com](https://vercel.com), add the environment variables from `.env.example` (including a strong 32+ char `JWT_SECRET`), and deploy!
