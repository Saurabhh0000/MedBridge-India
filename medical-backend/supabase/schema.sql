-- ============================================================================
-- MedBridge India — Supabase PostgreSQL Schema & Security Policies
-- Covers all 5 steps of the Medical Tourism Patient Intake Specification
-- ============================================================================

create extension if not exists "pgcrypto";

-- 1. Sequence & Helper for Auto-Generated Patient Reference IDs
create sequence if not exists public.patient_ref_seq start 1001;

create or replace function public.generate_patient_reference_id()
returns trigger
language plpgsql
security definer
as $$
begin
  if new.reference_id is null or new.reference_id = '' then
    new.reference_id := 'MC-IN-' || to_char(now() at time zone 'UTC', 'YYYYMMDD') || '-' || lpad(nextval('public.patient_ref_seq')::text, 4, '0');
  end if;
  return new;
end;
$$;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- 2. Partner Hospitals Table
create table if not exists public.hospitals (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  city text not null,
  accreditation text[] not null default array['NABH'],
  specialties text[] not null,
  beds_count integer not null default 300,
  intl_desk_available boolean not null default true,
  starting_package_usd integer,
  summary text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 3. Patient Inquiries Table (Steps 1, 2, 3 & 5)
create table if not exists public.patient_inquiries (
  id uuid primary key default gen_random_uuid(),
  reference_id text unique not null,
  status text not null default 'New'
    check (status in ('New', 'Under Review', 'Quote Sent', 'Visa Processing', 'Confirmed')),
  is_draft boolean not null default false,

  -- Step 1: Personal & Contact Information
  full_name text not null,
  date_of_birth date not null,
  calculated_age integer not null check (calculated_age >= 0 and calculated_age <= 130),
  gender text not null check (gender in ('Male', 'Female', 'Other', 'Prefer not to say')),
  nationality text not null,
  residence_country text not null,
  residence_city text not null,
  preferred_language text not null,
  phone_country_code text not null,
  mobile_number text not null,
  whatsapp_same boolean not null default true,
  whatsapp_number text,
  email text not null,
  emergency_contact_name text not null,
  emergency_contact_relation text not null,
  emergency_contact_phone text not null,

  -- Step 2: Medical & Treatment Details
  medical_specialty text not null,
  condition_procedure text not null,
  symptoms_history text not null,
  existing_diagnosis text,
  past_conditions text[] default '{}',
  past_conditions_notes text,
  current_medications text,
  known_allergies text not null,
  preferred_hospital text default 'Suggest best option',
  estimated_budget text,

  -- Step 3: Travel, Passport & Visa Details
  patient_type text not null check (patient_type in ('Domestic', 'International')),
  valid_passport boolean,
  passport_number text,
  passport_expiry date,
  passport_expiry_warning boolean default false,
  visa_letter_needed boolean default false,
  preferred_travel_start date,
  preferred_travel_end date,
  travel_flexible boolean default true,
  attendants_count integer default 0 check (attendants_count >= 0 and attendants_count <= 5),
  attendants_details jsonb default '[]'::jsonb,
  concierge_services text[] default '{}',

  -- Step 5: Consent, Privacy & Verification
  consent_privacy boolean not null default false,
  consent_medical_sharing boolean not null default false,
  contact_permissions text[] not null default '{}',
  consent_version text not null default 'v1.0-2026',
  submitted_at timestamptz not null default now(),

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_patient_inquiries_ref on public.patient_inquiries(reference_id);
create index if not exists idx_patient_inquiries_email on public.patient_inquiries(email);
create index if not exists idx_patient_inquiries_status on public.patient_inquiries(status);

drop trigger if exists trg_generate_patient_ref on public.patient_inquiries;
create trigger trg_generate_patient_ref
  before insert on public.patient_inquiries
  for each row execute function public.generate_patient_reference_id();

drop trigger if exists trg_patient_inquiries_updated on public.patient_inquiries;
create trigger trg_patient_inquiries_updated
  before update on public.patient_inquiries
  for each row execute function public.set_updated_at();

-- 4. Patient Documents Metadata Table (Step 4)
create table if not exists public.patient_documents (
  id uuid primary key default gen_random_uuid(),
  inquiry_id uuid not null references public.patient_inquiries(id) on delete cascade,
  document_type text not null check (
    document_type in (
      'recent_medical_reports',
      'imaging_scans',
      'prescriptions_discharge',
      'passport_bio_page',
      'attendant_passport',
      'insurance_sponsor_letter'
    )
  ),
  file_name text not null,
  mime_type text not null,
  file_size_bytes bigint not null check (file_size_bytes <= 10485760),
  storage_path text,
  cloud_link text,
  created_at timestamptz not null default now()
);

-- 5. Inquiry Status History Audit Log
create table if not exists public.inquiry_status_history (
  id uuid primary key default gen_random_uuid(),
  inquiry_id uuid not null references public.patient_inquiries(id) on delete cascade,
  status text not null,
  note text,
  changed_at timestamptz not null default now()
);

-- 5b. Doctors & Real-Time Consultation Bookings
create table if not exists public.doctors (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  specialty text not null,
  hospital_name text not null,
  city text not null,
  experience_years integer not null default 12,
  consultation_fee_usd integer not null default 30,
  available_slots text[] not null default array['10:00 AM IST', '12:30 PM IST', '03:00 PM IST', '05:30 PM IST'],
  languages text[] not null default array['English', 'Hindi'],
  bio text not null,
  profile_image_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.doctor_consultations (
  id uuid primary key default gen_random_uuid(),
  doctor_id uuid not null references public.doctors(id) on delete cascade,
  patient_name text not null,
  patient_email text not null,
  patient_mobile text not null,
  booking_date date not null,
  booking_slot text not null,
  notes text,
  status text not null default 'Scheduled' check (status in ('Scheduled', 'Completed', 'Cancelled')),
  created_at timestamptz not null default now(),
  unique (doctor_id, booking_date, booking_slot)
);

-- 6. Table Grants & Row-Level Security (RLS)
grant usage on schema public to anon, authenticated;
grant usage, select on sequence public.patient_ref_seq to anon, authenticated;

grant select on public.hospitals to anon, authenticated;
grant insert, update, delete on public.hospitals to authenticated;
grant insert on public.patient_inquiries to anon;
grant select, insert, update, delete on public.patient_inquiries to authenticated;
grant insert on public.patient_documents to anon;
grant select, insert, delete on public.patient_documents to authenticated;
grant select, insert on public.inquiry_status_history to authenticated;

grant select on public.doctors to anon, authenticated;
grant insert, update, delete on public.doctors to authenticated;
grant select, insert on public.doctor_consultations to anon, authenticated;
grant update, delete on public.doctor_consultations to authenticated;

alter table public.hospitals enable row level security;
alter table public.patient_inquiries enable row level security;
alter table public.patient_documents enable row level security;
alter table public.inquiry_status_history enable row level security;
alter table public.doctors enable row level security;
alter table public.doctor_consultations enable row level security;

-- Public can read active partner hospitals
create policy "Public read active hospitals"
  on public.hospitals for select
  using (is_active = true);

create policy "Authenticated staff insert hospitals"
  on public.hospitals for insert
  to authenticated
  with check (true);

create policy "Authenticated staff update hospitals"
  on public.hospitals for update
  to authenticated
  using (true)
  with check (true);

create policy "Authenticated staff delete hospitals"
  on public.hospitals for delete
  to authenticated
  using (true);

-- Doctors & Real-Time Consultations Policies
create policy "Public read active doctors"
  on public.doctors for select
  using (is_active = true);

create policy "Authenticated staff manage doctors"
  on public.doctors for all
  to authenticated
  using (true)
  with check (true);

create policy "Public read consultation slots"
  on public.doctor_consultations for select
  using (true);

create policy "Public book consultation"
  on public.doctor_consultations for insert
  with check (true);

create policy "Authenticated staff manage consultations"
  on public.doctor_consultations for update
  to authenticated
  using (true)
  with check (true);

create policy "Authenticated staff delete consultations"
  on public.doctor_consultations for delete
  to authenticated
  using (true);

-- Anyone can submit a patient inquiry (anonymous intake)
create policy "Public insert patient inquiries"
  on public.patient_inquiries for insert
  with check (consent_privacy = true and consent_medical_sharing = true);

-- Only authenticated medical coordinators/admins can read or update inquiries
create policy "Authenticated staff read inquiries"
  on public.patient_inquiries for select
  to authenticated
  using (true);

create policy "Authenticated staff update inquiries"
  on public.patient_inquiries for update
  to authenticated
  using (true)
  with check (true);

create policy "Authenticated staff delete inquiries"
  on public.patient_inquiries for delete
  to authenticated
  using (true);

create policy "Authenticated staff insert status history"
  on public.inquiry_status_history for insert
  to authenticated
  with check (true);

create policy "Authenticated staff read status history"
  on public.inquiry_status_history for select
  to authenticated
  using (true);

create policy "Public insert patient documents"
  on public.patient_documents for insert
  with check (true);

create policy "Authenticated staff read documents"
  on public.patient_documents for select
  to authenticated
  using (true);

-- Safe RPC for Patients to track their own Reference ID + Email
create or replace function public.lookup_inquiry_status(p_reference_id text, p_email text)
returns table (
  reference_id text,
  patient_name text,
  medical_specialty text,
  condition_procedure text,
  preferred_hospital text,
  status text,
  concierge_services text[],
  submitted_at timestamptz
)
language sql
security definer
as $$
  select
    reference_id,
    full_name as patient_name,
    medical_specialty,
    condition_procedure,
    preferred_hospital,
    status,
    concierge_services,
    submitted_at
  from public.patient_inquiries
  where upper(reference_id) = upper(trim(p_reference_id))
    and lower(email) = lower(trim(p_email))
  limit 1;
$$;

-- 7. Private Storage Bucket for Medical Reports & Passports (Never Public URLs)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'patient-documents',
  'patient-documents',
  false,
  10485760,
  array['application/pdf', 'image/jpeg', 'image/png', 'application/zip']
)
on conflict (id) do nothing;

create policy "Allow intake upload to private bucket"
  on storage.objects for insert
  with check (bucket_id = 'patient-documents');

create policy "Authenticated staff read private bucket"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'patient-documents');

-- Public Storage Bucket for Doctor Profile Pictures
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'doctor-avatars',
  'doctor-avatars',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do nothing;

create policy "Public read doctor avatars"
  on storage.objects for select
  using (bucket_id = 'doctor-avatars');

create policy "Authenticated staff upload doctor avatars"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'doctor-avatars');

create policy "Authenticated staff update doctor avatars"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'doctor-avatars');

create policy "Authenticated staff delete doctor avatars"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'doctor-avatars');

-- 8. Clean up 4 initial demo hospitals & seed verified Indian centers + doctors
delete from public.hospitals
where name in (
  'Apollo Hospitals Greams Road',
  'Apollo Hospitals, Greams Road',
  'Medanta — The Medicity',
  'Fortis Memorial Research Institute',
  'Kokilaben Dhirubhai Ambani Hospital'
);

insert into public.hospitals (name, city, accreditation, specialties, beds_count, starting_package_usd, summary)
values
  ('BLK-Max Super Speciality Hospital', 'New Delhi', array['JCI', 'NABH'], array['Oncology', 'Organ Transplant', 'Bariatric Surgery', 'Neurology'], 650, 3900, 'Central New Delhi tertiary hospital renowned for bone marrow transplants, CyberKnife oncology, and dedicated international patient floors.'),
  ('Artemis Hospital', 'Gurugram (Delhi NCR)', array['JCI', 'NABH'], array['Cardiology', 'Orthopedics', 'Neurology', 'IVF & Fertility'], 750, 3700, 'First JCI-accredited hospital in Gurugram, featuring minimally invasive cardiac & spine surgery and multilingual international coordinators.'),
  ('KIMS Hospitals, Secunderabad', 'Hyderabad', array['NABH'], array['Organ Transplant', 'Cardiology', 'Orthopedics', 'Urology'], 1000, 3200, 'Major South Indian quaternary-care hub offering cost-effective heart & lung transplants, joint replacements, and robotic urology.')
on conflict do nothing;

insert into public.doctors (full_name, specialty, hospital_name, city, experience_years, consultation_fee_usd, available_slots, languages, bio)
values
  ('Dr. Rajeshwari Nair, MCh', 'Cardiology & Cardiac Surgery', 'Artemis Hospital', 'Gurugram (Delhi NCR)', 18, 30, array['10:00 AM IST', '12:30 PM IST', '03:00 PM IST', '05:30 PM IST'], array['English', 'Hindi', 'Malayalam'], 'Senior Cardiothoracic & Vascular Surgeon specializing in off-pump CABG, valve repair, and minimally invasive cardiac surgery.'),
  ('Dr. Arvind Kulkarni, MS, MCh', 'Orthopedics & Joint Replacement', 'BLK-Max Super Speciality Hospital', 'New Delhi', 16, 25, array['09:30 AM IST', '11:30 AM IST', '04:00 PM IST', '06:00 PM IST'], array['English', 'Hindi', 'Marathi'], 'Robotic knee and hip replacement specialist with 4,500+ joint arthroplasties and international rehabilitation protocols.'),
  ('Dr. Vikramaditya Rao, DM', 'Oncology & Cancer Care', 'KIMS Hospitals, Secunderabad', 'Hyderabad', 15, 30, array['10:30 AM IST', '01:00 PM IST', '03:30 PM IST', '06:30 PM IST'], array['English', 'Hindi', 'Telugu'], 'Medical & Hemato-Oncologist focused on precision oncology, bone marrow transplantation, and immunotherapy.')
on conflict do nothing;

-- Enable Supabase Realtime for live consultation slot updates
alter publication supabase_realtime add table public.doctor_consultations;
