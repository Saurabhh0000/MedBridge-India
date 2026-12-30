import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { fetchActiveHospitals } from '../lib/supabase';
import {
  Building2,
  BedDouble,
  Utensils,
  CarFront,
  FileCheck2,
  PhoneCall,
  ArrowRight,
  ShieldCheck,
  Clock3,
  Check,
  Search,
  Stethoscope,
  Video,
  MapPin,
  LayoutGrid,
  List,
} from 'lucide-react';
import { DoctorBookingSection } from '../components/DoctorBookingSection';
import {
  PARTNER_HOSPITALS,
  INDIA_MEDICAL_HUBS,
  CORE_SPECIALTIES,
  PATIENT_JOURNEY_STEPS,
  CONCIERGE_PILLARS,
  PROCEDURE_COST_COMPARISON,
} from '../data/medicalData';
import {
  MotionReveal,
  MotionStaggerGroup,
  MotionStaggerItem,
  MotionScaleTap,
} from '../components/motion/MotionKit';
import { AdShowcase } from '../components/AdShowcase';
import { StatusTracker } from '../components/StatusTracker';
import { EmptyState } from '../components/UiStates';

const CONCIERGE_ICONS = {
  hotel_stay: BedDouble,
  fooding_meals: Utensils,
  local_cabs: CarFront,
  visa_desk: FileCheck2,
};

export function HomePage() {
  const [hospitals, setHospitals] = useState(PARTNER_HOSPITALS);
  const [hospitalQuery, setHospitalQuery] = useState('');
  const [selectedCity, setSelectedCity] = useState('All');
  const [hospitalView, setHospitalView] = useState('grid'); // 'grid' | 'list'

  useEffect(() => {
    fetchActiveHospitals().then((list) => {
      if (list) setHospitals(list);
    });
  }, []);

  const cities = ['All', ...new Set(hospitals.map((h) => h.city))];

  const filteredHospitals = hospitals.filter((hospital) => {
    const matchesCity = selectedCity === 'All' || hospital.city === selectedCity;
    const q = hospitalQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      hospital.name.toLowerCase().includes(q) ||
      hospital.city.toLowerCase().includes(q) ||
      hospital.specialties.some((s) => s.toLowerCase().includes(q));
    return matchesCity && matchesQuery;
  });

  return (
    <main>
      {/* HERO SECTION */}
      <section className="relative bg-gradient-to-b from-[var(--bg-surface)] to-white border-b border-[var(--border-subtle)] py-14 md:py-20">
        <div className="container-medical grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <MotionReveal y={14}>
              <div className="inline-flex items-center gap-2 rounded-full bg-white border border-[var(--border-subtle)] px-3.5 py-1.5 text-xs font-semibold text-[var(--brand-primary)] shadow-sm">
                <MapPin className="w-3.5 h-3.5 text-[var(--brand-accent)]" />
                <span>India Medical Care Hubs: {INDIA_MEDICAL_HUBS.join(' · ')}</span>
              </div>
            </MotionReveal>

            <MotionReveal delay={0.05} y={16}>
              <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.35rem] text-[var(--ink-primary)] leading-[1.08] tracking-tight">
                Accredited surgery in India, with every stay, meal, and ride handled.
              </h1>
            </MotionReveal>

            <MotionReveal delay={0.1} y={16}>
              <p className="text-base sm:text-lg text-[var(--ink-secondary)] max-w-xl leading-relaxed">
                Upload your reports once for a free 24-hour specialist evaluation and video teleconsultation with India’s top JCI &amp; NABH hospitals—plus visa letters, hotels, hygienic fooding, and airport cabs.
              </p>
            </MotionReveal>

            <MotionReveal delay={0.15} y={16}>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-1">
                <MotionScaleTap>
                  <Link
                    to="/contact"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--brand-primary)] px-6 py-3.5 text-base font-semibold text-white hover:bg-[var(--brand-primary-hover)] shadow-sm btn-transition"
                  >
                    <span>Get Free Treatment Plan</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </MotionScaleTap>
                <a
                  href="#tracker"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--border-strong)] bg-white px-5 py-3.5 text-base font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-surface)] btn-transition"
                >
                  <span>Track Existing Case</span>
                </a>
              </div>
            </MotionReveal>

            <MotionReveal delay={0.2} y={12}>
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs sm:text-sm font-medium text-[var(--ink-secondary)]">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[var(--brand-primary)]" />
                  JCI &amp; NABH Accredited Indian Hospitals
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Video className="w-4 h-4 text-[var(--brand-primary)]" />
                  Pre-Travel Surgeon Video Consult
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock3 className="w-4 h-4 text-[var(--brand-primary)]" />
                  Zero Wait-Time Surgery Slots
                </span>
              </div>
            </MotionReveal>
          </div>

          {/* Right Hero Care & Callback Card */}
          <div className="lg:col-span-5">
            <MotionReveal delay={0.12} y={20}>
              <div className="rounded-2xl border border-[var(--border-subtle)] bg-white p-6 sm:p-7 shadow-[var(--shadow-md)] space-y-5">
                <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-4">
                  <div>
                    <p className="text-xs font-semibold text-[var(--brand-accent)]">
                      India Patient Intake &amp; Callback Desk
                    </p>
                    <h2 className="text-lg font-bold text-[var(--ink-primary)] mt-0.5">
                      Choose your patient pathway
                    </h2>
                  </div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--bg-surface-alt)] text-[var(--brand-primary)]">
                    <PhoneCall className="w-5 h-5" />
                  </div>
                </div>

                <div className="space-y-3">
                  <Link
                    to="/contact?type=International"
                    className="block rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 hover:border-[var(--brand-primary)] btn-transition"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-[var(--ink-primary)]">
                        International Patient (Traveling to India)
                      </span>
                      <ArrowRight className="w-4 h-4 text-[var(--brand-primary)]" />
                    </div>
                    <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                      Hospital visa invitation letter, airport pickup, translator, hotel stay &amp; custom meals.
                    </p>
                  </Link>

                  <Link
                    to="/contact?type=Domestic"
                    className="block rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 hover:border-[var(--brand-primary)] btn-transition"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-[var(--ink-primary)]">
                        Domestic Indian Patient (Pan-India Care)
                      </span>
                      <ArrowRight className="w-4 h-4 text-[var(--brand-primary)]" />
                    </div>
                    <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                      Priority OPD &amp; surgery slot across metro cities, nearby guest house, tiffin fooding &amp; cabs.
                    </p>
                  </Link>
                </div>

                <div className="rounded-xl bg-[#09353e] p-4 text-white flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs text-[#a8cdd3]">24/7 India Coordinator Hub</p>
                    <p className="text-sm font-bold">+91 11 4000 9900</p>
                  </div>
                  <Link
                    to="/contact"
                    className="rounded-lg bg-[var(--brand-accent)] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[var(--brand-accent-hover)] shrink-0 btn-transition"
                  >
                    Request Callback
                  </Link>
                </div>
              </div>
            </MotionReveal>
          </div>
        </div>
      </section>

      {/* SPECIALTIES IN INDIA */}
      <section className="py-16 md:py-20 bg-white border-b border-[var(--border-subtle)]">
        <div className="container-medical">
          <div className="max-w-2xl mb-10">
            <div className="inline-flex items-center gap-2 rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] px-3 py-1 text-xs font-semibold text-[var(--brand-primary)] mb-3">
              <Stethoscope className="w-3.5 h-3.5" />
              <span>Centers of Excellence in India</span>
            </div>
            <h2 className="font-display text-3xl md:text-4xl text-[var(--ink-primary)]">
              Specialized surgeries &amp; treatments we coordinate
            </h2>
            <p className="mt-2 text-[var(--ink-secondary)]">
              Select a specialty to request a free doctor evaluation, itemized hospital estimate, and pre-travel video consultation.
            </p>
          </div>

          <MotionStaggerGroup className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {CORE_SPECIALTIES.map((spec) => (
              <MotionStaggerItem key={spec.name}>
                <Link
                  to={`/contact?specialty=${encodeURIComponent(spec.name)}`}
                  className="h-full flex flex-col justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 hover:border-[var(--brand-primary)] hover:bg-white hover:shadow-sm btn-transition"
                >
                  <div>
                    <h3 className="text-base font-bold text-[var(--ink-primary)]">{spec.name}</h3>
                    <p className="mt-2 text-xs text-[var(--ink-secondary)] leading-relaxed">
                      {spec.procedures}
                    </p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs font-semibold text-[var(--brand-primary)]">
                    <span>{spec.hubs}</span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                  </div>
                </Link>
              </MotionStaggerItem>
            ))}
          </MotionStaggerGroup>
        </div>
      </section>

      {/* 4-STEP PATIENT JOURNEY */}
      <section className="py-16 md:py-20 bg-[var(--bg-surface)] border-b border-[var(--border-subtle)]">
        <div className="container-medical">
          <div className="max-w-2xl mb-10">
            <h2 className="font-display text-3xl md:text-4xl text-[var(--ink-primary)]">
              How your treatment in India works
            </h2>
            <p className="mt-2 text-[var(--ink-secondary)]">
              From your first report upload to 90-day post-discharge follow-ups, one dedicated case coordinator stays with you.
            </p>
          </div>

          <MotionStaggerGroup className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {PATIENT_JOURNEY_STEPS.map((item) => (
              <MotionStaggerItem key={item.step}>
                <div className="h-full rounded-2xl border border-[var(--border-subtle)] bg-white p-6 space-y-3 shadow-sm">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--bg-surface-alt)] text-sm font-bold text-[var(--brand-primary)]">
                    {item.step}
                  </span>
                  <h3 className="text-base font-bold text-[var(--ink-primary)]">{item.title}</h3>
                  <p className="text-xs text-[var(--ink-secondary)] leading-relaxed">{item.description}</p>
                </div>
              </MotionStaggerItem>
            ))}
          </MotionStaggerGroup>
        </div>
      </section>

      {/* PARTNER HOSPITALS SECTION */}
      <section id="hospitals" className="py-16 md:py-20 bg-white">
        <div className="container-medical">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] px-3 py-1 text-xs font-semibold text-[var(--brand-primary)] mb-3">
                <Building2 className="w-3.5 h-3.5" />
                <span>Verified Indian Hospital Network</span>
              </div>
              <h2 className="font-display text-3xl md:text-4xl text-[var(--ink-primary)]">
                India’s leading JCI &amp; NABH accredited hospitals
              </h2>
              <p className="mt-2 text-[var(--ink-secondary)]">
                Compare verified quaternary-care hospitals across Delhi NCR, Chennai, Mumbai, and Hyderabad.
              </p>
            </div>

            {/* Search, City Filter & Grid/List Toggle */}
            <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto items-stretch sm:items-center">
              <div className="relative flex-1 sm:w-56">
                <Search className="w-4 h-4 text-[var(--ink-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={hospitalQuery}
                  onChange={(e) => setHospitalQuery(e.target.value)}
                  placeholder="Search hospital or specialty..."
                  aria-label="Search hospitals"
                  className="w-full rounded-lg border border-[var(--border-strong)] bg-white pl-10 pr-3.5 py-2.5 text-sm text-[var(--ink-primary)]"
                />
              </div>
              <select
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
                aria-label="Filter by city"
                className="rounded-lg border border-[var(--border-strong)] bg-white px-3.5 py-2.5 text-sm font-medium text-[var(--ink-primary)]"
              >
                {cities.map((city) => (
                  <option key={city} value={city}>
                    {city === 'All' ? 'All Indian Cities' : city}
                  </option>
                ))}
              </select>
              <div className="inline-flex items-center rounded-lg border border-[var(--border-strong)] bg-white p-1 self-start sm:self-auto">
                <button
                  type="button"
                  onClick={() => setHospitalView('grid')}
                  aria-label="Hospital grid view"
                  className={`rounded-md p-2 btn-transition ${
                    hospitalView === 'grid'
                      ? 'bg-[var(--brand-primary)] text-white'
                      : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-surface)]'
                  }`}
                >
                  <LayoutGrid className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setHospitalView('list')}
                  aria-label="Hospital list view"
                  className={`rounded-md p-2 btn-transition ${
                    hospitalView === 'list'
                      ? 'bg-[var(--brand-primary)] text-white'
                      : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-surface)]'
                  }`}
                >
                  <List className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {filteredHospitals.length === 0 ? (
            <EmptyState
              icon={Building2}
              title="No matching hospitals found"
              description="Try clearing your city filter or searching another specialty like Cardiology, Oncology, or Orthopedics."
              actionLabel="Reset Hospital Filters"
              onAction={() => {
                setHospitalQuery('');
                setSelectedCity('All');
              }}
            />
          ) : hospitalView === 'grid' ? (
            <MotionStaggerGroup className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredHospitals.map((hospital) => (
                <MotionStaggerItem key={hospital.id}>
                  <article className="h-full flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 hover:border-[var(--brand-primary)] btn-transition">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                        <span className="text-xs font-semibold text-[var(--brand-primary)]">
                          {hospital.city}
                        </span>
                        <div className="flex items-center gap-1.5">
                          {hospital.accreditation.map((badge) => (
                            <span
                              key={badge}
                              className="rounded-md bg-white border border-[var(--border-subtle)] px-2 py-0.5 text-xs font-bold text-[var(--ink-primary)]"
                            >
                              {badge}
                            </span>
                          ))}
                        </div>
                      </div>

                      <h3 className="text-xl font-bold text-[var(--ink-primary)]">{hospital.name}</h3>
                      <p className="mt-2 text-sm text-[var(--ink-secondary)] leading-relaxed">
                        {hospital.summary}
                      </p>

                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {hospital.specialties.map((spec) => (
                          <span
                            key={spec}
                            className="rounded-full bg-white border border-[var(--border-subtle)] px-2.5 py-1 text-xs font-medium text-[var(--ink-secondary)]"
                          >
                            {spec}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="mt-6 pt-4 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="text-xs text-[var(--ink-muted)]">Packages starting from</p>
                        <p className="text-base font-bold text-[var(--ink-primary)]">
                          {hospital.startingUsd}{' '}
                          <span className="text-xs font-normal text-[var(--ink-muted)]">
                            · {hospital.turnaround}
                          </span>
                        </p>
                      </div>
                      <Link
                        to={`/contact?hospital=${encodeURIComponent(hospital.name)}`}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-white border border-[var(--brand-primary)] px-4 py-2 text-sm font-semibold text-[var(--brand-primary)] hover:bg-[var(--brand-primary)] hover:text-white btn-transition"
                      >
                        <span>Request Opinion</span>
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </article>
                </MotionStaggerItem>
              ))}
            </MotionStaggerGroup>
          ) : (
            <div className="space-y-3">
              {filteredHospitals.map((hospital) => (
                <article
                  key={hospital.id}
                  className="flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 hover:border-[var(--brand-primary)] btn-transition"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-semibold text-[var(--brand-primary)]">{hospital.city}</span>
                      {hospital.accreditation.map((badge) => (
                        <span
                          key={badge}
                          className="rounded-md bg-white border border-[var(--border-subtle)] px-2 py-0.5 text-[0.7rem] font-bold text-[var(--ink-primary)]"
                        >
                          {badge}
                        </span>
                      ))}
                    </div>
                    <h3 className="text-lg font-bold text-[var(--ink-primary)]">{hospital.name}</h3>
                    <p className="text-xs text-[var(--ink-secondary)] max-w-2xl">{hospital.summary}</p>
                  </div>
                  <div className="flex items-center gap-4 shrink-0">
                    <div className="text-right">
                      <p className="text-xs text-[var(--ink-muted)]">From</p>
                      <p className="text-sm font-bold text-[var(--ink-primary)]">{hospital.startingUsd}</p>
                    </div>
                    <Link
                      to={`/contact?hospital=${encodeURIComponent(hospital.name)}`}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--brand-primary)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--brand-primary-hover)]"
                    >
                      <span>Request Opinion</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* REAL-TIME DOCTOR CONSULTATION BOOKING */}
      <DoctorBookingSection />

      {/* CONCIERGE SERVICES: HOTEL, FOODING, CABS & VISA */}
      <section id="concierge" className="py-16 md:py-20 bg-[#09353e] text-white">
        <div className="container-medical">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-semibold text-[#5eead4] mb-2">
              Complete India Travel &amp; Recovery Concierge
            </p>
            <h2 className="font-display text-3xl md:text-4xl text-white leading-tight">
              We manage your hotel, fooding, cabs, and visa from arrival to discharge
            </h2>
            <p className="mt-3 text-[#b9d6dc]">
              Patients and attendants never have to navigate unfamiliar cities alone. Select the support you need inside our 5-step intake form.
            </p>
          </div>

          <MotionStaggerGroup className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {CONCIERGE_PILLARS.map((pillar) => {
              const Icon = CONCIERGE_ICONS[pillar.id] || ShieldCheck;
              return (
                <MotionStaggerItem key={pillar.id}>
                  <div className="h-full rounded-2xl border border-[#1a5662] bg-[#0d414c] p-6 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#135664] text-[#5eead4]">
                          <Icon className="w-5 h-5" />
                        </div>
                        <span className="text-xs font-semibold text-[#9ac0c8]">{pillar.tag}</span>
                      </div>
                      <h3 className="text-lg font-bold text-white">{pillar.title}</h3>
                      <p className="mt-2 text-sm text-[#c5dfe4] leading-relaxed">
                        {pillar.description}
                      </p>
                    </div>
                    <ul className="mt-5 pt-4 border-t border-[#1a5662] space-y-2">
                      {pillar.highlights.map((h) => (
                        <li key={h} className="flex items-center gap-2 text-xs text-[#d9eef1]">
                          <Check className="w-3.5 h-3.5 text-[#5eead4] shrink-0" />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </MotionStaggerItem>
              );
            })}
          </MotionStaggerGroup>
        </div>
      </section>

      {/* COST COMPARISON SECTION */}
      <section id="costs" className="py-16 md:py-20 bg-white">
        <div className="container-medical">
          <div className="max-w-2xl mb-10">
            <h2 className="font-display text-3xl md:text-4xl text-[var(--ink-primary)]">
              Transparent surgical cost comparison in India
            </h2>
            <p className="mt-2 text-[var(--ink-secondary)]">
              Save 65% to 85% compared to US or European private hospitals with itemized hospital packages and clear recovery timelines.
            </p>
          </div>

          {/* Desktop Table */}
          <div className="hidden md:block overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-white shadow-sm">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[var(--bg-surface)] border-b border-[var(--border-subtle)] text-xs font-semibold text-[var(--ink-secondary)]">
                  <th className="py-4 px-6">Procedure / Surgery</th>
                  <th className="py-4 px-6">Specialty</th>
                  <th className="py-4 px-6">India Partner Estimate</th>
                  <th className="py-4 px-6">US / Western Avg.</th>
                  <th className="py-4 px-6">Hospital &amp; Recovery Stay</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)] text-sm">
                {PROCEDURE_COST_COMPARISON.map((row) => (
                  <tr key={row.procedure} className="hover:bg-[var(--bg-surface)] btn-transition">
                    <td className="py-4 px-6 font-semibold text-[var(--ink-primary)]">{row.procedure}</td>
                    <td className="py-4 px-6 text-[var(--ink-secondary)]">{row.specialty}</td>
                    <td className="py-4 px-6 font-bold text-[var(--brand-primary)]">{row.indiaCost}</td>
                    <td className="py-4 px-6 text-[var(--ink-muted)] line-through">{row.usCost}</td>
                    <td className="py-4 px-6 text-xs text-[var(--ink-secondary)]">{row.stayDays}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
          <div className="md:hidden space-y-3">
            {PROCEDURE_COST_COMPARISON.map((row) => (
              <div
                key={row.procedure}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-sm font-bold text-[var(--ink-primary)]">{row.procedure}</h3>
                  <span className="text-xs font-medium text-[var(--ink-muted)] shrink-0">{row.specialty}</span>
                </div>
                <p className="text-xs text-[var(--ink-secondary)]">{row.stayDays}</p>
                <div className="flex items-center justify-between pt-2 border-t border-[var(--border-subtle)] text-sm">
                  <span className="font-bold text-[var(--brand-primary)]">India: {row.indiaCost}</span>
                  <span className="text-xs text-[var(--ink-muted)] line-through">{row.usCost}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PROMOTIONAL ADS SHOWCASE */}
      <AdShowcase />

      {/* PATIENT REFERENCE TRACKER */}
      <StatusTracker />
    </main>
  );
}
