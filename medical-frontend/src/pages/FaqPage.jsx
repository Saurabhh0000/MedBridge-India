import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, HelpCircle, Search, ArrowRight } from 'lucide-react';
import { EmptyState } from '../components/UiStates';

const FAQ_ITEMS = [
  {
    category: 'Treatment & Hospitals',
    q: 'How do I get a treatment plan and surgery cost estimate in India?',
    a: 'Complete our 5-step Patient Intake Form and upload your recent medical reports (PDF, JPG, or PNG). Our medical coordinators forward your file to senior specialists at JCI/NABH-accredited Indian hospitals, and you receive an itemized quote within 24 hours.',
  },
  {
    category: 'Treatment & Hospitals',
    q: 'Can I speak with the Indian doctor before traveling?',
    a: 'Yes. You can book a real-time video consultation directly from our Home Page (#doctors) by choosing a specialist, selecting an available IST slot, and confirming your 10-digit mobile and email.',
  },
  {
    category: 'Medical Visa & Travel',
    q: 'How do I get a Medical Visa invitation letter for India?',
    a: 'In Step 3 of the Patient Intake Form, select "International Patient" and choose "Yes" for Visa Invitation Letter Needed. Upload your passport bio page (and attendant passport copies if applicable), and we coordinate the official hospital invitation letter for your Indian embassy.',
  },
  {
    category: 'Medical Visa & Travel',
    q: 'How many attendants can travel with me to India?',
    a: 'India Medical Attendant Visas (MX) typically allow up to 2–3 accompanying family members, and our intake form supports registering 0–5 attendants with their names and relationships.',
  },
  {
    category: 'Stay, Fooding & Cabs',
    q: 'Do you arrange hotels, hygienic fooding, and airport cabs?',
    a: 'Yes. During Step 3 of the intake form, you can select Airport Pickup, Hotel / Guest House, Hygienic Fooding / Meals (including Halal, vegetarian, diabetic, or low-sodium), Local Cabs, Wheelchair Assistance, and Local SIM Card.',
  },
  {
    category: 'Stay, Fooding & Cabs',
    q: 'Is this service also available for domestic Indian patients?',
    a: 'Yes. Patients traveling from other states across India can choose "Domestic Patient" to get priority OPD/surgery slots, nearby guest houses, tiffin fooding, and station/airport cabs.',
  },
  {
    category: 'Payments & Privacy',
    q: 'Are my passport and medical reports stored securely?',
    a: 'Yes. All uploaded medical reports and passport copies are stored in private, encrypted Supabase cloud storage (never public URLs) with strict Row-Level Security so only authorized coordinators can access them.',
  },
  {
    category: 'Payments & Privacy',
    q: 'How do I track my application status after submitting?',
    a: 'Upon submitting the 5-step form, you receive an auto-generated Patient Reference ID (e.g., MC-IN-YYYYMMDD-XXXX). Enter this ID and your email in the "Track Case" section on the Home Page anytime.',
  },
];

export function FaqPage() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [openIndex, setOpenIndex] = useState(0);

  const categories = ['All', ...new Set(FAQ_ITEMS.map((i) => i.category))];

  const filtered = FAQ_ITEMS.filter((item) => {
    const matchCat = category === 'All' || item.category === category;
    const q = query.trim().toLowerCase();
    const matchQ = !q || item.q.toLowerCase().includes(q) || item.a.toLowerCase().includes(q);
    return matchCat && matchQ;
  });

  return (
    <main className="py-12 md:py-18 bg-[var(--bg-surface)] min-h-screen">
      <div className="container-medical max-w-4xl space-y-8">
        <div className="space-y-3">
          <span className="inline-flex items-center gap-2 rounded-full bg-white border border-[var(--border-subtle)] px-3.5 py-1.5 text-xs font-semibold text-[var(--brand-primary)]">
            <HelpCircle className="w-4 h-4 text-[var(--brand-accent)]" />
            <span>Frequently Asked Questions</span>
          </span>
          <h1 className="font-display text-4xl text-[var(--ink-primary)]">
            Everything you need to know before traveling for care
          </h1>
          <p className="text-sm sm:text-base text-[var(--ink-secondary)]">
            Answers on Indian hospital accreditation, Medical Visas, real-time doctor consultations, hotel stay, fooding, and cabs.
          </p>
        </div>

        {/* Search & Category Filter */}
        <div className="flex flex-col sm:flex-row gap-3 rounded-xl border border-[var(--border-subtle)] bg-white p-4 shadow-sm">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[var(--ink-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search questions (visa, hotel, cost, reports)..."
              className="w-full rounded-lg border border-[var(--border-strong)] bg-white pl-10 pr-3.5 py-2 text-sm"
            />
          </div>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="sm:w-56 rounded-lg border border-[var(--border-strong)] bg-white px-3.5 py-2 text-sm font-medium"
          >
            {categories.map((c) => (
              <option key={c} value={c}>{c === 'All' ? 'All Topics' : c}</option>
            ))}
          </select>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            icon={HelpCircle}
            title="No matching questions found"
            description="Try clearing your search or contact our 24/7 coordinator desk directly."
            actionLabel="Reset FAQ Filter"
            onAction={() => {
              setQuery('');
              setCategory('All');
            }}
          />
        ) : (
          <div className="space-y-3">
            {filtered.map((item, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div
                  key={item.q}
                  className="rounded-xl border border-[var(--border-subtle)] bg-white overflow-hidden shadow-sm"
                >
                  <button
                    type="button"
                    onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                    aria-expanded={isOpen}
                    className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left"
                  >
                    <div>
                      <span className="text-[0.7rem] font-semibold text-[var(--brand-primary)]">
                        {item.category}
                      </span>
                      <h2 className="text-sm sm:text-base font-bold text-[var(--ink-primary)] mt-0.5">
                        {item.q}
                      </h2>
                    </div>
                    <ChevronDown
                      className={`w-5 h-5 text-[var(--ink-muted)] shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 pt-1 text-sm text-[var(--ink-secondary)] leading-relaxed border-t border-[var(--border-subtle)]">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        <div className="rounded-2xl bg-[#09353e] text-white p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-bold">Still have questions about your surgery?</h3>
            <p className="text-xs sm:text-sm text-[#b9d6dc]">
              Fill out the 5-step intake form and our coordinator will call you back.
            </p>
          </div>
          <Link
            to="/contact"
            className="inline-flex items-center gap-2 rounded-xl bg-[var(--brand-accent)] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[var(--brand-accent-hover)] shrink-0"
          >
            <span>Request Callback</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </main>
  );
}
