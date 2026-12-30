import React from 'react';
import { Link } from 'react-router-dom';
import { FileCheck2, ArrowLeft } from 'lucide-react';

export function TermsPage() {
  return (
    <main className="py-12 md:py-16 bg-[var(--bg-surface)] min-h-screen">
      <div className="container-medical max-w-3xl">
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-white p-6 sm:p-10 shadow-sm space-y-6">
          <div className="border-b border-[var(--border-subtle)] pb-5 space-y-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--brand-primary)]">
              <FileCheck2 className="w-4 h-4" />
              <span>Terms &amp; Conditions · Consent Version v1.0-2026</span>
            </span>
            <h1 className="font-display text-3xl sm:text-4xl text-[var(--ink-primary)]">
              Terms of Service &amp; Medical Facilitation
            </h1>
            <p className="text-xs text-[var(--ink-muted)]">Effective Date: December 30, 2026</p>
          </div>

          <section className="space-y-2 text-sm text-[var(--ink-secondary)] leading-relaxed">
            <h2 className="text-base font-bold text-[var(--ink-primary)]">1. Scope of Facilitation Services</h2>
            <p>
              MedBridge India operates as a healthcare facilitation and patient concierge platform connecting domestic and international patients with JCI- and NABH-accredited hospitals in India. We coordinate specialist opinions, video teleconsultations, hospital visa invitation letters, hotel accommodations, hygienic meal plans (fooding), and airport/local cab transfers.
            </p>
          </section>

          <section className="space-y-2 text-sm text-[var(--ink-secondary)] leading-relaxed">
            <h2 className="text-base font-bold text-[var(--ink-primary)]">2. Clinical Responsibility &amp; Medical Advice</h2>
            <p>
              MedBridge India is not a hospital and does not practice medicine. All clinical diagnoses, surgical procedures, treatment plans, and prescriptions are provided independently by licensed physicians and partner hospitals in India. Cost estimates shared prior to physical examination are indicative and subject to final clinical evaluation upon arrival.
            </p>
          </section>

          <section className="space-y-2 text-sm text-[var(--ink-secondary)] leading-relaxed">
            <h2 className="text-base font-bold text-[var(--ink-primary)]">3. Accurate Patient Information &amp; Passports</h2>
            <p>
              Patients must provide accurate personal, medical, allergy, and passport information in the 5-step intake form. International patients are responsible for ensuring their passport has at least 6 months of validity remaining for Indian Medical Visa issuance.
            </p>
          </section>

          <section className="space-y-2 text-sm text-[var(--ink-secondary)] leading-relaxed">
            <h2 className="text-base font-bold text-[var(--ink-primary)]">4. Real-Time Consultation Bookings</h2>
            <p>
              Video consultation slots are booked in Indian Standard Time (IST). Rescheduling or cancellation requests should be communicated to your assigned coordinator at least 12 hours prior to the scheduled slot.
            </p>
          </section>

          <section className="space-y-2 text-sm text-[var(--ink-secondary)] leading-relaxed">
            <h2 className="text-base font-bold text-[var(--ink-primary)]">5. Governing Law</h2>
            <p>
              These Terms &amp; Conditions are governed by the laws of India, with exclusive jurisdiction in the courts of New Delhi, India.
            </p>
          </section>

          <div className="pt-4 border-t border-[var(--border-subtle)] flex items-center justify-between">
            <Link to="/" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--brand-primary)] hover:underline">
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Home</span>
            </Link>
            <Link to="/privacy" className="text-xs font-semibold text-[var(--brand-primary)] hover:underline">
              Read Privacy Policy →
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
