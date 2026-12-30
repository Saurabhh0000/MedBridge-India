# MedBridge India — Medical Tourism & Patient Intake Platform

A full-stack medical tourism platform for international and domestic patients seeking accredited surgical care in India, featuring a 5-step patient intake wizard, real-time Indian specialist teleconsultation booking, concierge coordination (hotel, fooding, cabs, medical visa), and a dedicated Admin Operations Dashboard.

## Repository Structure

```text
Medical/
├── medical-frontend/    # React 19 + Vite + Tailwind CSS + Motion + Supabase Client
└── medical-backend/     # Express REST API + Supabase PostgreSQL Schema & RLS Policies
```

## Quick Start

### 1. Database Setup (Supabase PostgreSQL)
1. Create a project at [supabase.com](https://supabase.com).
2. Run `medical-backend/supabase/schema.sql` in the **Supabase SQL Editor**.
3. Create an admin coordinator account in **Authentication → Users**.

### 2. Backend (`medical-backend`)
```bash
cd medical-backend
cp .env.example .env   # Add SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY
npm install
npm run dev
```

### 3. Frontend (`medical-frontend`)
```bash
cd medical-frontend
cp .env.example .env   # Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY
npm install
npm run dev
```

## Security Notes
- `.env` files are excluded via `.gitignore` and must never be committed.
- `SUPABASE_SERVICE_ROLE_KEY` belongs only in `medical-backend/.env`.
- Patient documents and passport copies are stored in a private Supabase Storage bucket (`patient-documents`) accessed via temporary signed URLs.
