import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import {
  Video,
  Calendar,
  Clock,
  Search,
  LayoutGrid,
  List,
  Building2,
  CheckCircle2,
  X,
  Loader2,
  Stethoscope,
} from 'lucide-react';
import {
  fetchActiveDoctors,
  fetchBookedSlots,
  bookDoctorConsultation,
  supabase,
  isSupabaseConfigured,
} from '../lib/supabase';
import { VERIFIED_DOCTORS } from '../data/medicalData';
import { EmptyState } from './UiStates';

export function DoctorBookingSection() {
  const [doctors, setDoctors] = useState(VERIFIED_DOCTORS);
  const [query, setQuery] = useState('');
  const [specialtyFilter, setSpecialtyFilter] = useState('All');
  const [cityFilter, setCityFilter] = useState('All');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'list'

  // Booking Modal State
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [bookingDate, setBookingDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [bookedSlots, setBookedSlots] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState('');
  const [patientName, setPatientName] = useState('');
  const [patientEmail, setPatientEmail] = useState('');
  const [patientMobile, setPatientMobile] = useState('');
  const [notes, setNotes] = useState('');
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchActiveDoctors().then((list) => {
      if (list) setDoctors(list);
    });
  }, []);

  // Load booked slots & subscribe to Supabase Realtime when modal is open
  useEffect(() => {
    if (!selectedDoctor || !bookingDate) return;
    let active = true;

    const loadSlots = async () => {
      setLoadingSlots(true);
      const slots = await fetchBookedSlots(selectedDoctor.id, bookingDate);
      if (active) {
        setBookedSlots(slots);
        setLoadingSlots(false);
      }
    };
    loadSlots();

    let channel = null;
    if (isSupabaseConfigured && supabase) {
      channel = supabase
        .channel(`slots-${selectedDoctor.id}-${bookingDate}`)
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'doctor_consultations',
            filter: `doctor_id=eq.${selectedDoctor.id}`,
          },
          () => {
            loadSlots();
          }
        )
        .subscribe();
    }

    return () => {
      active = false;
      if (channel && supabase) {
        supabase.removeChannel(channel);
      }
    };
  }, [selectedDoctor, bookingDate]);

  const specialties = ['All', ...new Set(doctors.map((d) => d.specialty))];
  const cities = ['All', ...new Set(doctors.map((d) => d.city))];

  const filteredDoctors = doctors.filter((doc) => {
    const matchSpec = specialtyFilter === 'All' || doc.specialty === specialtyFilter;
    const matchCity = cityFilter === 'All' || doc.city === cityFilter;
    const q = query.trim().toLowerCase();
    const matchQ =
      !q ||
      doc.full_name.toLowerCase().includes(q) ||
      doc.hospital_name.toLowerCase().includes(q) ||
      doc.specialty.toLowerCase().includes(q);
    return matchSpec && matchCity && matchQ;
  });

  const validateBooking = () => {
    const errs = {};
    if (!patientName.trim() || patientName.trim().length < 2) {
      errs.patientName = 'Enter patient full name.';
    }
    const cleanEmail = patientEmail.trim();
    if (!cleanEmail || !cleanEmail.includes('@') || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      errs.patientEmail = 'Enter a valid email address containing @.';
    }
    const digitsOnly = patientMobile.replace(/\D/g, '');
    if (digitsOnly.length !== 10) {
      errs.patientMobile = 'Mobile number must be exactly 10 digits.';
    }
    if (!selectedSlot) {
      errs.selectedSlot = 'Select an available consultation time slot.';
    }
    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleBookSubmit = async (e) => {
    e.preventDefault();
    if (!validateBooking()) {
      toast.error('Please fix the highlighted fields (10-digit mobile & valid @ email).');
      return;
    }

    setSubmitting(true);
    try {
      await bookDoctorConsultation({
        doctor_id: selectedDoctor.id,
        patient_name: patientName.trim(),
        patient_email: patientEmail.trim().toLowerCase(),
        patient_mobile: patientMobile.replace(/\D/g, ''),
        booking_date: bookingDate,
        booking_slot: selectedSlot,
        notes: notes.trim() || null,
      });
      toast.success(
        `Consultation booked with ${selectedDoctor.full_name} on ${bookingDate} at ${selectedSlot}!`
      );
      setBookedSlots((prev) => [...prev, selectedSlot]);
      setSelectedSlot('');
      setPatientName('');
      setPatientEmail('');
      setPatientMobile('');
      setNotes('');
      setSelectedDoctor(null);
    } catch (err) {
      toast.error(err.message || 'Could not complete booking.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="doctors" className="py-16 md:py-20 bg-[var(--bg-surface)] border-y border-[var(--border-subtle)]">
      <div className="container-medical">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-white border border-[var(--border-subtle)] px-3 py-1 text-xs font-semibold text-[var(--brand-primary)] mb-3">
              <Video className="w-3.5 h-3.5 text-[var(--brand-accent)]" />
              <span>Real-Time Indian Specialist Teleconsultation</span>
            </div>
            <h2 className="font-display text-3xl md:text-4xl text-[var(--ink-primary)]">
              Book a live video consultation with senior Indian doctors
            </h2>
            <p className="mt-2 text-[var(--ink-secondary)]">
              Pick a specialist, check real-time IST slots, and confirm your video opinion before traveling to India.
            </p>
          </div>

          {/* Grid / List View Switcher */}
          <div className="inline-flex items-center rounded-xl border border-[var(--border-strong)] bg-white p-1 self-start lg:self-auto">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-label="Grid view"
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold btn-transition ${
                viewMode === 'grid'
                  ? 'bg-[var(--brand-primary)] text-white'
                  : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-surface)]'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Grid</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              aria-label="List view"
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold btn-transition ${
                viewMode === 'list'
                  ? 'bg-[var(--brand-primary)] text-white'
                  : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-surface)]'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span>List</span>
            </button>
          </div>
        </div>

        {/* Filters Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-8 rounded-xl border border-[var(--border-subtle)] bg-white p-4 shadow-sm">
          <div className="relative">
            <Search className="w-4 h-4 text-[var(--ink-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search doctor or hospital..."
              aria-label="Search doctors"
              className="w-full rounded-lg border border-[var(--border-strong)] bg-white pl-10 pr-3.5 py-2 text-sm"
            />
          </div>
          <select
            value={specialtyFilter}
            onChange={(e) => setSpecialtyFilter(e.target.value)}
            aria-label="Filter doctors by specialty"
            className="rounded-lg border border-[var(--border-strong)] bg-white px-3.5 py-2 text-sm font-medium"
          >
            {specialties.map((s) => (
              <option key={s} value={s}>{s === 'All' ? 'All Specialties' : s}</option>
            ))}
          </select>
          <select
            value={cityFilter}
            onChange={(e) => setCityFilter(e.target.value)}
            aria-label="Filter doctors by city"
            className="rounded-lg border border-[var(--border-strong)] bg-white px-3.5 py-2 text-sm font-medium"
          >
            {cities.map((c) => (
              <option key={c} value={c}>{c === 'All' ? 'All Indian Cities' : c}</option>
            ))}
          </select>
        </div>

        {filteredDoctors.length === 0 ? (
          <EmptyState
            icon={Stethoscope}
            title="No doctors match your filter"
            description="Try resetting your specialty or city filter."
            actionLabel="Reset Doctor Filters"
            onAction={() => {
              setQuery('');
              setSpecialtyFilter('All');
              setCityFilter('All');
            }}
          />
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {filteredDoctors.map((doc) => (
              <article
                key={doc.id}
                className="flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-white p-6 shadow-sm hover:border-[var(--brand-primary)] btn-transition"
              >
                <div className="flex items-start gap-3.5">
                  <DoctorAvatar doc={doc} size="md" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="rounded-md bg-[var(--bg-surface-alt)] px-2.5 py-0.5 text-xs font-semibold text-[var(--brand-primary)] truncate">
                        {doc.specialty}
                      </span>
                      <span className="text-xs font-bold text-[var(--ink-secondary)] shrink-0">
                        {doc.experience_years} yrs exp
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-[var(--ink-primary)] mt-1">{doc.full_name}</h3>
                    <p className="text-xs font-semibold text-[var(--ink-secondary)] flex items-center gap-1.5 mt-1">
                      <Building2 className="w-3.5 h-3.5 text-[var(--brand-primary)] shrink-0" />
                      <span className="truncate">{doc.hospital_name} · {doc.city}</span>
                    </p>
                  </div>
                </div>
                <p className="mt-3 text-xs text-[var(--ink-secondary)] leading-relaxed">{doc.bio}</p>

                <div className="mt-5 pt-4 border-t border-[var(--border-subtle)] flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[0.7rem] text-[var(--ink-muted)]">Video Consult</p>
                    <p className="text-sm font-bold text-[var(--ink-primary)]">${doc.consultation_fee_usd} USD</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedDoctor(doc);
                      setSelectedSlot('');
                      setFormErrors({});
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--brand-primary)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--brand-primary-hover)] btn-transition"
                  >
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Book Slot</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {filteredDoctors.map((doc) => (
              <article
                key={doc.id}
                className="flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-xl border border-[var(--border-subtle)] bg-white p-5 shadow-sm hover:border-[var(--brand-primary)] btn-transition"
              >
                <div className="flex items-start gap-3.5">
                  <DoctorAvatar doc={doc} size="md" />
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-[var(--bg-surface-alt)] px-2.5 py-0.5 text-xs font-semibold text-[var(--brand-primary)]">
                        {doc.specialty}
                      </span>
                      <span className="text-xs text-[var(--ink-muted)]">
                        {doc.experience_years} yrs exp · {doc.languages?.join(', ')}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-[var(--ink-primary)]">{doc.full_name}</h3>
                    <p className="text-xs text-[var(--ink-secondary)]">
                      {doc.hospital_name} ({doc.city}) — {doc.bio}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4 shrink-0">
                  <div className="text-right">
                    <p className="text-[0.7rem] text-[var(--ink-muted)]">Video Consult</p>
                    <p className="text-sm font-bold text-[var(--ink-primary)]">${doc.consultation_fee_usd}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedDoctor(doc);
                      setSelectedSlot('');
                      setFormErrors({});
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--brand-primary)] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[var(--brand-primary-hover)]"
                  >
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Book Slot</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* REAL-TIME CONSULTATION BOOKING MODAL */}
      {selectedDoctor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/50" onClick={() => setSelectedDoctor(null)} />
          <div className="relative z-10 w-full max-w-lg rounded-2xl border border-[var(--border-subtle)] bg-white p-6 shadow-2xl max-h-[92vh] overflow-y-auto space-y-4">
            <div className="flex items-start justify-between gap-3 border-b border-[var(--border-subtle)] pb-3">
              <div className="flex items-center gap-3">
                <DoctorAvatar doc={selectedDoctor} size="sm" />
                <div>
                  <p className="text-xs font-semibold text-[var(--brand-primary)]">
                    Real-Time Teleconsultation Booking
                  </p>
                  <h3 className="text-lg font-bold text-[var(--ink-primary)]">{selectedDoctor.full_name}</h3>
                  <p className="text-xs text-[var(--ink-muted)]">
                    {selectedDoctor.specialty} · {selectedDoctor.hospital_name}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedDoctor(null)}
                aria-label="Close booking modal"
                className="rounded-lg border border-[var(--border-subtle)] p-1.5 text-[var(--ink-secondary)]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleBookSubmit} noValidate className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[var(--ink-secondary)] mb-1">
                  Select Consultation Date *
                </label>
                <input
                  type="date"
                  min={new Date().toISOString().split('T')[0]}
                  value={bookingDate}
                  onChange={(e) => {
                    setBookingDate(e.target.value);
                    setSelectedSlot('');
                  }}
                  className="w-full rounded-lg border border-[var(--border-strong)] px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[var(--ink-secondary)] mb-1.5">
                  Real-Time Available Slots (IST) *
                </label>
                {loadingSlots ? (
                  <p className="text-xs text-[var(--ink-muted)] flex items-center gap-1.5">
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Checking live slot availability...
                  </p>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    {(selectedDoctor.available_slots || []).map((slot) => {
                      const isBooked = bookedSlots.includes(slot);
                      const isPicked = selectedSlot === slot;
                      return (
                        <button
                          key={slot}
                          type="button"
                          disabled={isBooked}
                          onClick={() => {
                            setSelectedSlot(slot);
                            setFormErrors((p) => ({ ...p, selectedSlot: undefined }));
                          }}
                          className={`flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold btn-transition ${
                            isBooked
                              ? 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-muted)] line-through cursor-not-allowed opacity-60'
                              : isPicked
                              ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white'
                              : 'border-[var(--border-strong)] bg-white text-[var(--ink-primary)] hover:border-[var(--brand-primary)]'
                          }`}
                        >
                          <Clock className="w-3.5 h-3.5" />
                          <span>{isBooked ? `${slot} (Booked)` : slot}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
                {formErrors.selectedSlot && (
                  <p className="mt-1 text-xs font-semibold text-[var(--status-danger)]">
                    {formErrors.selectedSlot}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-[var(--ink-secondary)] mb-1">
                  Patient Full Name *
                </label>
                <input
                  type="text"
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                  placeholder="Enter patient name"
                  className="w-full rounded-lg border border-[var(--border-strong)] px-3 py-2 text-sm"
                />
                {formErrors.patientName && (
                  <p className="mt-1 text-xs font-semibold text-[var(--status-danger)]">
                    {formErrors.patientName}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[var(--ink-secondary)] mb-1">
                    10-Digit Mobile Number *
                  </label>
                  <input
                    type="tel"
                    maxLength={10}
                    value={patientMobile}
                    onChange={(e) => setPatientMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
                    placeholder="9876543210"
                    className="w-full rounded-lg border border-[var(--border-strong)] px-3 py-2 text-sm"
                  />
                  {formErrors.patientMobile && (
                    <p className="mt-1 text-xs font-semibold text-[var(--status-danger)]">
                      {formErrors.patientMobile}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[var(--ink-secondary)] mb-1">
                    Email Address (with @) *
                  </label>
                  <input
                    type="email"
                    value={patientEmail}
                    onChange={(e) => setPatientEmail(e.target.value)}
                    placeholder="patient@example.com"
                    className="w-full rounded-lg border border-[var(--border-strong)] px-3 py-2 text-sm"
                  />
                  {formErrors.patientEmail && (
                    <p className="mt-1 text-xs font-semibold text-[var(--status-danger)]">
                      {formErrors.patientEmail}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[var(--ink-secondary)] mb-1">
                  Brief Health Concern (Optional)
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Share key symptoms or question for the doctor..."
                  className="w-full rounded-lg border border-[var(--border-strong)] px-3 py-2 text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--brand-accent)] px-4 py-3 text-sm font-bold text-white hover:bg-[var(--brand-accent-hover)] disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Confirming Slot...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Confirm Real-Time Consultation</span>
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}

function DoctorAvatar({ doc, size = 'md' }) {
  const dim = size === 'sm' ? 'h-12 w-12 text-sm' : 'h-16 w-16 text-base';
  const initials = (doc?.full_name || 'DR')
    .replace(/^Dr\.\s*/i, '')
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase();

  if (doc?.profile_image_url) {
    return (
      <img
        src={doc.profile_image_url}
        alt={doc.full_name}
        className={`${dim} rounded-xl object-cover border border-[var(--border-subtle)] shrink-0 bg-[var(--bg-surface)]`}
      />
    );
  }

  return (
    <div
      aria-hidden="true"
      className={`${dim} rounded-xl bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] text-[var(--brand-primary)] font-bold flex items-center justify-center shrink-0`}
    >
      {initials || 'DR'}
    </div>
  );
}
