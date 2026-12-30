import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { Search, CheckCircle2, Clock, FileSearch, Plane, ShieldCheck } from 'lucide-react';
import { lookupInquiryStatus } from '../lib/supabase';
import { ClinicalLoader, EmptyState } from './UiStates';

const STATUS_PIPELINE = ['New', 'Under Review', 'Quote Sent', 'Visa Processing', 'Confirmed'];

export function StatusTracker() {
  const [referenceId, setReferenceId] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [result, setResult] = useState(null);

  const handleLookup = async (e) => {
    e.preventDefault();
    if (!referenceId.trim() || !email.trim()) {
      toast.error('Please enter both your Patient Reference ID and Email address.');
      return;
    }

    setLoading(true);
    setHasSearched(true);
    try {
      const data = await lookupInquiryStatus(referenceId, email);
      setResult(data);
      if (data) {
        toast.success(`Case ${data.reference_id} located.`);
      } else {
        toast('No matching case found. Check your Reference ID and Email.', { icon: 'ℹ️' });
      }
    } catch (err) {
      toast.error(err.message || 'Unable to look up case status right now.');
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  const currentStageIndex = result ? STATUS_PIPELINE.indexOf(result.status) : -1;

  return (
    <section id="tracker" className="py-16 md:py-20 bg-white">
      <div className="container-medical">
        <div className="max-w-3xl mx-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 md:p-8 shadow-sm">
          <div className="mb-6">
            <h2 className="font-display text-2xl md:text-3xl text-[var(--ink-primary)]">
              Track your Patient Reference ID
            </h2>
            <p className="mt-1.5 text-sm text-[var(--ink-secondary)]">
              Enter the Reference ID (e.g., <code className="rounded bg-white px-1.5 py-0.5 border border-[var(--border-subtle)] text-xs font-semibold">MC-IN-20261230-1042</code>) and email used during registration to check your coordinator review status.
            </p>
          </div>

          <form onSubmit={handleLookup} className="grid grid-cols-1 sm:grid-cols-12 gap-3">
            <div className="sm:col-span-5">
              <label htmlFor="track-ref" className="block text-xs font-semibold text-[var(--ink-secondary)] mb-1">
                Patient Reference ID
              </label>
              <input
                id="track-ref"
                type="text"
                value={referenceId}
                onChange={(e) => setReferenceId(e.target.value)}
                placeholder="MC-IN-YYYYMMDD-XXXX"
                className="w-full rounded-lg border border-[var(--border-strong)] bg-white px-3.5 py-2.5 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]"
              />
            </div>
            <div className="sm:col-span-5">
              <label htmlFor="track-email" className="block text-xs font-semibold text-[var(--ink-secondary)] mb-1">
                Registered Email
              </label>
              <input
                id="track-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="patient@example.com"
                className="w-full rounded-lg border border-[var(--border-strong)] bg-white px-3.5 py-2.5 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]"
              />
            </div>
            <div className="sm:col-span-2 flex items-end">
              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-[var(--brand-primary)] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[var(--brand-primary-hover)] disabled:opacity-60 btn-transition"
              >
                <Search className="w-4 h-4" />
                <span>Track</span>
              </button>
            </div>
          </form>

          <div className="mt-6">
            {loading ? (
              <ClinicalLoader label="Verifying your Reference ID in PostgreSQL..." />
            ) : !hasSearched ? (
              <EmptyState
                icon={FileSearch}
                title="Ready to track your consultation"
                description="Once you submit the 5-step patient intake form, your auto-generated Reference ID appears immediately and can be tracked here anytime."
              />
            ) : !result ? (
              <EmptyState
                icon={Clock}
                title="No matching patient record found"
                description="Double-check your Reference ID and Email address, or submit a new intake request if you haven't registered yet."
                actionLabel="Clear Search"
                onAction={() => {
                  setReferenceId('');
                  setEmail('');
                  setHasSearched(false);
                }}
              />
            ) : (
              <div className="rounded-xl border border-[var(--border-subtle)] bg-white p-5 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
                  <div>
                    <p className="text-xs font-medium text-[var(--ink-muted)]">Reference ID</p>
                    <p className="text-base font-bold text-[var(--brand-primary)]">{result.reference_id}</p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-[var(--ink-muted)]">Patient</p>
                    <p className="text-sm font-semibold text-[var(--ink-primary)]">{result.patient_name}</p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-[var(--ink-muted)]">Specialty</p>
                    <p className="text-sm font-semibold text-[var(--ink-primary)]">{result.medical_specialty}</p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--status-success-bg)] px-3 py-1 text-xs font-semibold text-[var(--status-success)]">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {result.status}
                  </span>
                </div>

                {/* 5-Stage Progress Pipeline */}
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {STATUS_PIPELINE.map((stage, idx) => {
                    const active = idx <= currentStageIndex;
                    return (
                      <div
                        key={stage}
                        className={`rounded-lg border px-3 py-2.5 text-center text-xs font-semibold ${
                          active
                            ? 'border-[var(--brand-primary)] bg-[var(--bg-surface-alt)] text-[var(--brand-primary)]'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-muted)]'
                        }`}
                      >
                        {stage}
                      </div>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--ink-muted)]">
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-[var(--brand-primary)]" />
                    Preferred Hospital: {result.preferred_hospital || 'Suggest best option'}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Plane className="w-4 h-4 text-[var(--brand-primary)]" />
                    Submitted: {new Date(result.submitted_at).toLocaleString()}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
