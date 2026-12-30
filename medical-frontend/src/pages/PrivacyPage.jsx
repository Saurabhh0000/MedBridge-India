import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, ArrowLeft } from 'lucide-react';

export function PrivacyPage() {
  return (
    <main className="py-12 md:py-16 bg-[var(--bg-surface)] min-h-screen">
      <div className="container-medical max-w-3xl">
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-white p-6 sm:p-10 shadow-sm space-y-6">
          <div className="border-b border-[var(--border-subtle)] pb-5 space-y-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--brand-primary)]">
              <ShieldCheck className="w-4 h-4" />
              <span>Privacy Policy · Consent Version v1.0-2026</span>
            </span>
            <h1 className="font-display text-3xl sm:text-4xl text-[var(--ink-primary)]">
              Patient Data Privacy &amp; Security Policy
            </h1>
            <p className="text-xs text-[var(--ink-muted)]">Effective Date: December 30, 2026</p>
          </div>

          <section className="space-y-2 text-sm text-[var(--ink-secondary)] leading-relaxed">
            <h2 className="text-base font-bold text-[var(--ink-primary)]">1. Information We Collect</h2>
            <p>
              When you submit our 5-step Patient Intake Form or book a doctor consultation, we collect your identity details (name, date of birth, gender, nationality), contact details (10-digit mobile/WhatsApp, email, emergency contact), medical history (specialty, symptoms, medications, allergies), travel/passport details, and uploaded medical reports or passport copies.
            </p>
          </section>

          <section className="space-y-2 text-sm text-[var(--ink-secondary)] leading-relaxed">
            <h2 className="text-base font-bold text-[var(--ink-primary)]">2. Encrypted Private Storage &amp; Access Control</h2>
            <p>
              All patient records are stored in PostgreSQL with Row-Level Security (RLS) enabled. Uploaded medical reports, scans, and passport bio pages are stored in private, encrypted cloud storage buckets (never public URLs) and are accessible only to authenticated MedBridge India medical coordinators via temporary signed URLs.
            </p>
          </section>

          <section className="space-y-2 text-sm text-[var(--ink-secondary)] leading-relaxed">
            <h2 className="text-base font-bold text-[var(--ink-primary)]">3. Sharing with Accredited Partner Hospitals</h2>
            <p>
              With your explicit consent in Step 5 of the intake form, we share your clinical summary and reports strictly with shortlisted JCI/NABH partner hospitals and specialists in India for treatment evaluation, cost estimation, and medical visa invitation letters. We never sell or rent patient data to third-party advertisers.
            </p>
          </section>

          <section className="space-y-2 text-sm text-[var(--ink-secondary)] leading-relaxed">
            <h2 className="text-base font-bold text-[var(--ink-primary)]">4. Your Rights &amp; Data Deletion</h2>
            <p>
              You may request access to, correction of, or permanent deletion of your medical inquiry and uploaded documents at any time by contacting our Data Protection Desk at{' '}
              <a href="mailto:care@medbridgeindia.org" className="text-[var(--brand-primary)] font-semibold underline">
                care@medbridgeindia.org
              </a>{' '}
              with your Patient Reference ID.
            </p>
          </section>

          <div className="pt-4 border-t border-[var(--border-subtle)] flex items-center justify-between">
            <Link to="/" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--brand-primary)] hover:underline">
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Home</span>
            </Link>
            <Link to="/terms" className="text-xs font-semibold text-[var(--brand-primary)] hover:underline">
              Read Terms &amp; Conditions →
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
