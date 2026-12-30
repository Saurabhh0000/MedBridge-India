import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  UserCheck,
  Stethoscope,
  Plane,
  FileUp,
  ShieldCheck,
  ChevronRight,
  ChevronLeft,
  Save,
  CheckCircle2,
  AlertTriangle,
  UploadCloud,
  Trash2,
  Copy,
  Loader2,
  PhoneCall,
} from 'lucide-react';
import {
  COUNTRIES_LIST,
  LANGUAGES_LIST,
  COUNTRY_DIAL_CODES,
  MEDICAL_SPECIALTIES,
  PARTNER_HOSPITALS,
} from '../data/medicalData';
import { submitPatientInquiry, isSupabaseConfigured, fetchActiveHospitals } from '../lib/supabase';
import { MotionStepPanel } from '../components/motion/MotionKit';

const DRAFT_KEY = 'medbridge_intake_draft_v1';

const STEPS = [
  { id: 1, title: 'Personal & Contact', icon: UserCheck },
  { id: 2, title: 'Medical Details', icon: Stethoscope },
  { id: 3, title: 'Travel, Visa & Stay', icon: Plane },
  { id: 4, title: 'Document Uploads', icon: FileUp },
  { id: 5, title: 'Consent & Submit', icon: ShieldCheck },
];

const INITIAL_FORM = {
  // Step 1
  fullName: '',
  dateOfBirth: '',
  calculatedAge: '',
  gender: '',
  nationality: 'Nigeria',
  residenceCountry: 'Nigeria',
  residenceCity: '',
  preferredLanguage: 'English',
  phoneCountryCode: '+234',
  mobileNumber: '',
  whatsappSame: true,
  whatsappNumber: '',
  email: '',
  emergencyName: '',
  emergencyRelation: '',
  emergencyPhone: '',

  // Step 2
  medicalSpecialty: '',
  conditionProcedure: '',
  symptomsHistory: '',
  existingDiagnosis: '',
  pastConditions: [],
  pastConditionsNotes: '',
  currentMedications: '',
  knownAllergies: 'None',
  preferredHospital: 'Suggest best option',
  estimatedBudget: 'Self-pay',

  // Step 3
  patientType: 'International',
  validPassport: 'Yes',
  passportNumber: '',
  passportExpiry: '',
  passportExpiryWarning: false,
  visaLetterNeeded: 'Yes',
  travelFlexible: true,
  preferredTravelStart: '',
  preferredTravelEnd: '',
  attendantsCount: 1,
  attendantsDetails: [{ name: '', relation: '' }],
  conciergeServices: ['Airport Pickup', 'Hotel / Guest House', 'Hygienic Fooding / Meals', 'Local Cabs'],

  // Step 4
  imagingCloudLink: '',
  deferReportsLater: false,

  // Step 5
  consentPrivacy: false,
  consentMedicalSharing: false,
  contactPermissions: ['Phone Call', 'WhatsApp', 'Email'],
  botAnswer: '',
};

function calculateAgeFromDob(dobString) {
  if (!dobString) return '';
  const dob = new Date(dobString);
  const today = new Date();
  if (dob > today) return -1;
  let age = today.getFullYear() - dob.getFullYear();
  const m = today.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) {
    age--;
  }
  return age;
}

function isUnderSixMonths(dateStr) {
  if (!dateStr) return false;
  const expiry = new Date(dateStr);
  const sixMonthsFromNow = new Date();
  sixMonthsFromNow.setMonth(sixMonthsFromNow.getMonth() + 6);
  return expiry < sixMonthsFromNow;
}

export function ContactUsPage() {
  const [searchParams] = useSearchParams();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [documents, setDocuments] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState(null);
  const [hasDraft, setHasDraft] = useState(false);
  const [hospitalOptions, setHospitalOptions] = useState(PARTNER_HOSPITALS);

  useEffect(() => {
    fetchActiveHospitals().then((list) => {
      if (list?.length) setHospitalOptions(list);
    });
  }, []);

  // Bot challenge numbers
  const [captcha] = useState(() => {
    const a = Math.floor(2 + Math.random() * 7);
    const b = Math.floor(1 + Math.random() * 8);
    return { a, b, sum: a + b };
  });

  // Load saved draft or URL query prefills
  useEffect(() => {
    try {
      const saved = localStorage.getItem(DRAFT_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        setForm((prev) => ({ ...prev, ...parsed }));
        setHasDraft(true);
      }
    } catch {
      // ignore invalid draft
    }

    const qType = searchParams.get('type');
    const qHospital = searchParams.get('hospital');
    const qSpecialty = searchParams.get('specialty');

    setForm((prev) => ({
      ...prev,
      ...(qType === 'Domestic' || qType === 'International'
        ? {
            patientType: qType,
            nationality: qType === 'Domestic' ? 'India' : prev.nationality,
            residenceCountry: qType === 'Domestic' ? 'India' : prev.residenceCountry,
            phoneCountryCode: qType === 'Domestic' ? '+91' : prev.phoneCountryCode,
          }
        : {}),
      ...(qHospital ? { preferredHospital: qHospital } : {}),
      ...(qSpecialty ? { medicalSpecialty: qSpecialty } : {}),
    }));
  }, [searchParams]);

  const updateField = (field, value) => {
    setForm((prev) => {
      const next = { ...prev, [field]: value };
      if (field === 'dateOfBirth') {
        next.calculatedAge = calculateAgeFromDob(value);
      }
      if (field === 'passportExpiry') {
        next.passportExpiryWarning = isUnderSixMonths(value);
      }
      if (field === 'attendantsCount') {
        const count = Math.max(0, Math.min(5, Number(value) || 0));
        next.attendantsCount = count;
        const current = [...(prev.attendantsDetails || [])];
        while (current.length < count) current.push({ name: '', relation: '' });
        next.attendantsDetails = current.slice(0, count);
      }
      return next;
    });
    if (errors[field]) {
      setErrors((prev) => {
        const copy = { ...prev };
        delete copy[field];
        return copy;
      });
    }
  };

  const toggleArrayItem = (field, item) => {
    setForm((prev) => {
      const exists = prev[field].includes(item);
      return {
        ...prev,
        [field]: exists ? prev[field].filter((i) => i !== item) : [...prev[field], item],
      };
    });
  };

  const handleSaveDraft = () => {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(form));
      setHasDraft(true);
      toast.success('Progress saved locally! You can resume anytime.');
    } catch {
      toast.error('Unable to save draft in this browser.');
    }
  };

  const handleFileAdd = (docType, fileList) => {
    const allowed = ['application/pdf', 'image/jpeg', 'image/png', 'application/zip'];
    const maxBytes = 10 * 1024 * 1024;

    Array.from(fileList).forEach((file) => {
      if (!allowed.includes(file.type)) {
        toast.error(`Unsupported file type (${file.name}). Use PDF, JPG, PNG, or ZIP.`);
        return;
      }
      if (file.size > maxBytes) {
        toast.error(`${file.name} exceeds 10 MB limit.`);
        return;
      }
      setDocuments((prev) => [
        ...prev,
        {
          id: `${docType}-${Date.now()}-${Math.random()}`,
          documentType: docType,
          file,
          name: file.name,
          size: file.size,
        },
      ]);
      toast.success(`Attached ${file.name}`);
    });
  };

  const removeDocument = (id) => {
    setDocuments((prev) => prev.filter((d) => d.id !== id));
  };

  const validateStep = (targetStep) => {
    const nextErrors = {};

    if (targetStep === 1) {
      if (!form.fullName.trim() || form.fullName.trim().length < 2) {
        nextErrors.fullName = 'Full name as on passport/ID is required.';
      }
      if (!form.dateOfBirth) {
        nextErrors.dateOfBirth = 'Date of birth is required.';
      } else if (form.calculatedAge < 0) {
        nextErrors.dateOfBirth = 'Date of birth cannot be in the future.';
      }
      if (!form.gender) nextErrors.gender = 'Please select gender.';
      if (!form.nationality) nextErrors.nationality = 'Nationality is required.';
      if (!form.residenceCountry) nextErrors.residenceCountry = 'Country of residence is required.';
      if (!form.residenceCity.trim()) nextErrors.residenceCity = 'City of residence is required.';
      if (!form.preferredLanguage) nextErrors.preferredLanguage = 'Preferred language is required.';
      if (!form.mobileNumber.trim() || form.mobileNumber.replace(/\D/g, '').length !== 10) {
        nextErrors.mobileNumber = 'Mobile number must be exactly 10 digits.';
      }
      if (!form.whatsappSame && form.whatsappNumber.replace(/\D/g, '').length !== 10) {
        nextErrors.whatsappNumber = 'WhatsApp number must be exactly 10 digits.';
      }
      if (!form.email.trim() || !form.email.includes('@') || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
        nextErrors.email = 'Valid email address containing @ is required.';
      }
      if (!form.emergencyName.trim()) nextErrors.emergencyName = 'Emergency contact name is required.';
      if (!form.emergencyRelation.trim()) nextErrors.emergencyRelation = 'Relation is required.';
      if (!form.emergencyPhone.trim() || form.emergencyPhone.replace(/\D/g, '').length < 10) {
        nextErrors.emergencyPhone = 'Emergency phone must be at least 10 digits.';
      }
    }

    if (targetStep === 2) {
      if (!form.medicalSpecialty) nextErrors.medicalSpecialty = 'Please select a medical specialty.';
      if (!form.conditionProcedure.trim()) {
        nextErrors.conditionProcedure = 'Specific condition or surgery sought is required.';
      }
      if (!form.symptomsHistory.trim() || form.symptomsHistory.trim().length < 20) {
        nextErrors.symptomsHistory = 'Please describe symptoms & history (at least 20 characters).';
      }
      if (!form.knownAllergies.trim()) {
        nextErrors.knownAllergies = 'Enter "None" or list known drug/food allergies.';
      }
    }

    if (targetStep === 3) {
      if (!form.patientType) nextErrors.patientType = 'Please choose Domestic or International.';
      if (form.patientType === 'International') {
        if (!form.validPassport) nextErrors.validPassport = 'Please indicate if you have a valid passport.';
        if (form.validPassport === 'Yes') {
          if (!form.passportNumber.trim()) nextErrors.passportNumber = 'Passport number is required.';
          if (!form.passportExpiry) nextErrors.passportExpiry = 'Passport expiry date is required.';
        }
        if (!form.visaLetterNeeded) nextErrors.visaLetterNeeded = 'Please indicate if a visa invitation letter is needed.';
      }
    }

    if (targetStep === 4) {
      const hasMedicalReport = documents.some((d) => d.documentType === 'recent_medical_reports');
      if (!hasMedicalReport && !form.deferReportsLater) {
        nextErrors.recent_medical_reports =
          'Upload at least one recent medical report OR check "I will email reports later".';
      }
      if (form.patientType === 'International' && form.visaLetterNeeded === 'Yes' && !form.deferReportsLater) {
        const hasPassportCopy = documents.some((d) => d.documentType === 'passport_bio_page');
        if (!hasPassportCopy) {
          nextErrors.passport_bio_page =
            'Passport bio page is required for visa invitation letters (or check "Email later").';
        }
      }
    }

    if (targetStep === 5) {
      if (!form.consentPrivacy) nextErrors.consentPrivacy = 'You must accept the Privacy Policy & Terms.';
      if (!form.consentMedicalSharing) {
        nextErrors.consentMedicalSharing = 'Consent to share records with partner hospitals is required.';
      }
      if (form.contactPermissions.length === 0) {
        nextErrors.contactPermissions = 'Select at least one contact channel (Phone, WhatsApp, or Email).';
      }
      if (Number(form.botAnswer) !== captcha.sum) {
        nextErrors.botAnswer = `Incorrect answer. Please solve ${captcha.a} + ${captcha.b}.`;
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(step)) {
      setStep((s) => Math.min(5, s + 1));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      toast.error('Please fix the highlighted fields before continuing.');
    }
  };

  const handlePrev = () => {
    setStep((s) => Math.max(1, s - 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateStep(5)) {
      toast.error('Please complete all required consent & verification checks.');
      return;
    }

    setSubmitting(true);
    try {
      const payloadDocs = [...documents];
      if (form.imagingCloudLink.trim()) {
        payloadDocs.push({
          documentType: 'imaging_scans',
          file: null,
          cloudLink: form.imagingCloudLink.trim(),
        });
      }

      const res = await submitPatientInquiry(form, payloadDocs);
      localStorage.removeItem(DRAFT_KEY);
      setConfirmation(res);
      toast.success(`Inquiry submitted! Reference ID: ${res.reference_id}`);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      toast.error(err.message || 'Submission failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const progressPct = useMemo(() => (step / STEPS.length) * 100, [step]);

  if (confirmation) {
    return (
      <main className="py-12 md:py-20 bg-[var(--bg-surface)] min-h-[75vh]">
        <div className="container-medical max-w-2xl">
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-white p-6 sm:p-10 shadow-[var(--shadow-md)] text-center space-y-6">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[var(--status-success-bg)] text-[var(--status-success)]">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div>
              <p className="text-xs font-semibold text-[var(--brand-primary)]">
                Consultation Request Confirmed
              </p>
              <h1 className="font-display text-3xl sm:text-4xl text-[var(--ink-primary)] mt-1">
                Thank you, {confirmation.patient_name}
              </h1>
              <p className="mt-2 text-sm text-[var(--ink-secondary)]">
                Your medical coordinator has received your file and will call you within{' '}
                <strong>2–4 hours</strong> (24/7 international &amp; domestic desk).
              </p>
            </div>

            <div className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5 space-y-2">
              <p className="text-xs font-medium text-[var(--ink-muted)]">Your Auto-Generated Patient Reference ID</p>
              <div className="flex items-center justify-center gap-3">
                <span className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--brand-primary)]">
                  {confirmation.reference_id}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(confirmation.reference_id);
                    toast.success('Reference ID copied!');
                  }}
                  aria-label="Copy Reference ID"
                  className="rounded-lg border border-[var(--border-subtle)] bg-white p-2 text-[var(--ink-secondary)] hover:text-[var(--brand-primary)]"
                >
                  <Copy className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs text-[var(--ink-muted)]">
                Status: <strong className="text-[var(--status-success)]">{confirmation.status}</strong> · Saved via{' '}
                {confirmation.mode === 'supabase' ? 'Supabase PostgreSQL' : 'Local Intake Store (configure .env for live Supabase)'}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <Link
                to="/#tracker"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--brand-primary)] px-5 py-3 text-sm font-semibold text-white hover:bg-[var(--brand-primary-hover)]"
              >
                <span>Track Case Status</span>
              </Link>
              <Link
                to="/"
                className="w-full sm:w-auto inline-flex items-center justify-center rounded-xl border border-[var(--border-strong)] bg-white px-5 py-3 text-sm font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-surface)]"
              >
                Return to Home
              </Link>
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="py-10 md:py-14 bg-[var(--bg-surface)] min-h-screen">
      <div className="container-medical max-w-4xl">
        {/* Header */}
        <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[var(--brand-primary)]">
              5-Step Patient Intake &amp; Callback Request
            </p>
            <h1 className="font-display text-3xl md:text-4xl text-[var(--ink-primary)] mt-1">
              Get your surgery estimate &amp; coordinator callback
            </h1>
            <p className="mt-1.5 text-sm text-[var(--ink-secondary)]">
              {isSupabaseConfigured
                ? 'Connected to encrypted Supabase PostgreSQL & private document storage.'
                : 'Demo-ready mode: saves locally until VITE_SUPABASE_URL is configured.'}
            </p>
          </div>
          <button
            type="button"
            onClick={handleSaveDraft}
            className="inline-flex items-center gap-2 self-start rounded-lg border border-[var(--border-strong)] bg-white px-3.5 py-2 text-xs font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-surface-alt)] btn-transition"
          >
            <Save className="w-4 h-4 text-[var(--brand-primary)]" />
            <span>Save Draft</span>
          </button>
        </div>

        {hasDraft && (
          <div className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-white px-4 py-3 text-xs text-[var(--ink-secondary)]">
            <span>A saved draft was loaded so you can continue where you left off.</span>
            <button
              type="button"
              onClick={() => {
                localStorage.removeItem(DRAFT_KEY);
                setForm(INITIAL_FORM);
                setHasDraft(false);
                toast('Draft cleared.');
              }}
              className="font-semibold text-[var(--brand-accent)] hover:underline shrink-0"
            >
              Reset Form
            </button>
          </div>
        )}

        {/* Stepper Bar */}
        <div className="mb-6 rounded-2xl border border-[var(--border-subtle)] bg-white p-4 sm:p-5 shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold text-[var(--ink-secondary)] mb-2.5">
            <span>
              Step {step} of {STEPS.length}: {STEPS[step - 1].title}
            </span>
            <span>{Math.round(progressPct)}% complete</span>
          </div>
          <div className="h-2 w-full rounded-full bg-[var(--bg-surface-alt)] overflow-hidden">
            <div
              className="h-full rounded-full bg-[var(--brand-primary)] transition-[width] duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <div className="mt-4 grid grid-cols-5 gap-2">
            {STEPS.map((s) => {
              const Icon = s.icon;
              const isActive = s.id === step;
              const isDone = s.id < step;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    if (s.id < step) setStep(s.id);
                  }}
                  disabled={s.id > step}
                  className={`flex flex-col sm:flex-row items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-xs font-semibold border btn-transition ${
                    isActive
                      ? 'border-[var(--brand-primary)] bg-[var(--bg-surface-alt)] text-[var(--brand-primary)]'
                      : isDone
                      ? 'border-[var(--border-subtle)] bg-white text-[var(--status-success)] hover:bg-[var(--bg-surface)]'
                      : 'border-transparent bg-[var(--bg-surface)] text-[var(--ink-muted)] opacity-70 cursor-not-allowed'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="hidden md:inline truncate">{s.title}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Form Card */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="rounded-2xl border border-[var(--border-subtle)] bg-white p-5 sm:p-8 shadow-sm"
        >
          <MotionStepPanel stepKey={step}>
            {/* STEP 1: PERSONAL & CONTACT */}
            {step === 1 && (
              <div className="space-y-5">
                <div className="border-b border-[var(--border-subtle)] pb-3">
                  <h2 className="text-xl font-bold text-[var(--ink-primary)]">
                    1. Personal &amp; Contact Information
                  </h2>
                  <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                    Exact details help our coordinator assign a translator and prepare hospital registration.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Field label="Full Name (as on passport / ID)" required error={errors.fullName}>
                    <input
                      type="text"
                      value={form.fullName}
                      onChange={(e) => updateField('fullName', e.target.value)}
                      placeholder="e.g. Amina Bello"
                      className={inputClass(errors.fullName)}
                    />
                  </Field>

                  <div className="grid grid-cols-3 gap-2.5">
                    <div className="col-span-2">
                      <Field label="Date of Birth" required error={errors.dateOfBirth}>
                        <input
                          type="date"
                          max={new Date().toISOString().split('T')[0]}
                          value={form.dateOfBirth}
                          onChange={(e) => updateField('dateOfBirth', e.target.value)}
                          className={inputClass(errors.dateOfBirth)}
                        />
                      </Field>
                    </div>
                    <div>
                      <Field label="Age">
                        <input
                          type="text"
                          readOnly
                          value={form.calculatedAge !== '' && form.calculatedAge >= 0 ? `${form.calculatedAge} yrs` : '—'}
                          className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2.5 text-sm font-semibold text-[var(--ink-secondary)]"
                        />
                      </Field>
                    </div>
                  </div>

                  <Field label="Gender" required error={errors.gender}>
                    <select
                      value={form.gender}
                      onChange={(e) => updateField('gender', e.target.value)}
                      className={inputClass(errors.gender)}
                    >
                      <option value="">Select gender</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                      <option value="Prefer not to say">Prefer not to say</option>
                    </select>
                  </Field>

                  <Field label="Nationality (Passport Country)" required error={errors.nationality}>
                    <select
                      value={form.nationality}
                      onChange={(e) => updateField('nationality', e.target.value)}
                      className={inputClass(errors.nationality)}
                    >
                      {COUNTRIES_LIST.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </Field>

                  <Field label="Country of Residence" required error={errors.residenceCountry}>
                    <select
                      value={form.residenceCountry}
                      onChange={(e) => updateField('residenceCountry', e.target.value)}
                      className={inputClass(errors.residenceCountry)}
                    >
                      {COUNTRIES_LIST.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </Field>

                  <Field label="City of Residence" required error={errors.residenceCity}>
                    <input
                      type="text"
                      value={form.residenceCity}
                      onChange={(e) => updateField('residenceCity', e.target.value)}
                      placeholder="e.g. Lagos, Dubai, Dhaka, Patna"
                      className={inputClass(errors.residenceCity)}
                    />
                  </Field>

                  <Field label="Preferred Language" required error={errors.preferredLanguage}>
                    <select
                      value={form.preferredLanguage}
                      onChange={(e) => updateField('preferredLanguage', e.target.value)}
                      className={inputClass(errors.preferredLanguage)}
                    >
                      {LANGUAGES_LIST.map((lang) => (
                        <option key={lang} value={lang}>{lang}</option>
                      ))}
                    </select>
                  </Field>

                  <Field label="Email Address" required error={errors.email}>
                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) => updateField('email', e.target.value)}
                      placeholder="patient@example.com"
                      className={inputClass(errors.email)}
                    />
                  </Field>
                </div>

                {/* Mobile & WhatsApp */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Field label="Mobile Number (with Country Code)" required error={errors.mobileNumber}>
                    <div className="flex gap-2">
                      <select
                        value={form.phoneCountryCode}
                        onChange={(e) => updateField('phoneCountryCode', e.target.value)}
                        aria-label="Country dial code"
                        className="w-36 rounded-lg border border-[var(--border-strong)] bg-white px-2.5 py-2.5 text-sm"
                      >
                        {COUNTRY_DIAL_CODES.map((d) => (
                          <option key={d.code} value={d.code}>{d.label}</option>
                        ))}
                      </select>
                      <input
                        type="tel"
                        value={form.mobileNumber}
                        onChange={(e) => updateField('mobileNumber', e.target.value)}
                        placeholder="8012345678"
                        className={inputClass(errors.mobileNumber)}
                      />
                    </div>
                    <label className="mt-2 inline-flex items-center gap-2 text-xs font-medium text-[var(--ink-secondary)]">
                      <input
                        type="checkbox"
                        checked={form.whatsappSame}
                        onChange={(e) => updateField('whatsappSame', e.target.checked)}
                        className="rounded border-[var(--border-strong)] text-[var(--brand-primary)]"
                      />
                      <span>Same number is active on WhatsApp</span>
                    </label>
                  </Field>

                  {!form.whatsappSame && (
                    <Field label="WhatsApp Number" required error={errors.whatsappNumber}>
                      <input
                        type="tel"
                        value={form.whatsappNumber}
                        onChange={(e) => updateField('whatsappNumber', e.target.value)}
                        placeholder="+234 801 234 5678"
                        className={inputClass(errors.whatsappNumber)}
                      />
                    </Field>
                  )}
                </div>

                {/* Emergency Contact */}
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-3">
                  <p className="text-xs font-bold text-[var(--ink-primary)]">
                    Emergency Contact (Family / Guardian) *
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <Field label="Contact Name" required error={errors.emergencyName}>
                      <input
                        type="text"
                        value={form.emergencyName}
                        onChange={(e) => updateField('emergencyName', e.target.value)}
                        placeholder="Full name"
                        className={inputClass(errors.emergencyName)}
                      />
                    </Field>
                    <Field label="Relation" required error={errors.emergencyRelation}>
                      <input
                        type="text"
                        value={form.emergencyRelation}
                        onChange={(e) => updateField('emergencyRelation', e.target.value)}
                        placeholder="Spouse / Son / Sibling"
                        className={inputClass(errors.emergencyRelation)}
                      />
                    </Field>
                    <Field label="Phone Number" required error={errors.emergencyPhone}>
                      <input
                        type="tel"
                        value={form.emergencyPhone}
                        onChange={(e) => updateField('emergencyPhone', e.target.value)}
                        placeholder="+234..."
                        className={inputClass(errors.emergencyPhone)}
                      />
                    </Field>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 2: MEDICAL & TREATMENT DETAILS */}
            {step === 2 && (
              <div className="space-y-5">
                <div className="border-b border-[var(--border-subtle)] pb-3">
                  <h2 className="text-xl font-bold text-[var(--ink-primary)]">
                    2. Medical &amp; Treatment Details
                  </h2>
                  <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                    Used by our partner hospital specialists to prepare an accurate surgical quote.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Field label="Medical Specialty" required error={errors.medicalSpecialty}>
                    <select
                      value={form.medicalSpecialty}
                      onChange={(e) => updateField('medicalSpecialty', e.target.value)}
                      className={inputClass(errors.medicalSpecialty)}
                    >
                      <option value="">Select specialty</option>
                      {MEDICAL_SPECIALTIES.map((spec) => (
                        <option key={spec} value={spec}>{spec}</option>
                      ))}
                    </select>
                  </Field>

                  <Field label="Condition / Procedure Sought" required error={errors.conditionProcedure}>
                    <input
                      type="text"
                      value={form.conditionProcedure}
                      onChange={(e) => updateField('conditionProcedure', e.target.value)}
                      placeholder="e.g. Bypass surgery, Knee replacement, IVF"
                      className={inputClass(errors.conditionProcedure)}
                    />
                  </Field>
                </div>

                <Field
                  label="Current Symptoms & Medical History (duration, severity)"
                  required
                  error={errors.symptomsHistory}
                >
                  <textarea
                    rows={4}
                    maxLength={1000}
                    value={form.symptomsHistory}
                    onChange={(e) => updateField('symptomsHistory', e.target.value)}
                    placeholder="Briefly describe symptoms, when they started, and any urgent pain or mobility issues..."
                    className={inputClass(errors.symptomsHistory)}
                  />
                  <p className="mt-1 text-right text-xs text-[var(--ink-muted)]">
                    {form.symptomsHistory.length} / 1000 characters
                  </p>
                </Field>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Field label="Existing Local Diagnosis (Optional)">
                    <input
                      type="text"
                      value={form.existingDiagnosis}
                      onChange={(e) => updateField('existingDiagnosis', e.target.value)}
                      placeholder="Diagnosis given by local doctor"
                      className={inputClass()}
                    />
                  </Field>

                  <Field label="Known Drug or Food Allergies" required error={errors.knownAllergies}>
                    <input
                      type="text"
                      value={form.knownAllergies}
                      onChange={(e) => updateField('knownAllergies', e.target.value)}
                      placeholder='Enter "None" or list allergies'
                      className={inputClass(errors.knownAllergies)}
                    />
                  </Field>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[var(--ink-secondary)] mb-2">
                    Past Surgeries / Chronic Conditions (Optional)
                  </label>
                  <div className="flex flex-wrap gap-2.5 mb-2.5">
                    {['Diabetes', 'High BP', 'Heart Disease', 'Prior Operations', 'Kidney / Liver'].map((cond) => (
                      <label
                        key={cond}
                        className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={form.pastConditions.includes(cond)}
                          onChange={() => toggleArrayItem('pastConditions', cond)}
                        />
                        <span>{cond}</span>
                      </label>
                    ))}
                  </div>
                  <input
                    type="text"
                    value={form.pastConditionsNotes}
                    onChange={(e) => updateField('pastConditionsNotes', e.target.value)}
                    placeholder="Additional notes on past surgeries or conditions..."
                    className={inputClass()}
                  />
                </div>

                <Field label="Current Medications & Daily Dosages (Optional)">
                  <textarea
                    rows={2}
                    value={form.currentMedications}
                    onChange={(e) => updateField('currentMedications', e.target.value)}
                    placeholder="e.g. Metformin 500mg, Aspirin 75mg"
                    className={inputClass()}
                  />
                </Field>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Field label="Preferred Hospital (Optional)">
                    <select
                      value={form.preferredHospital}
                      onChange={(e) => updateField('preferredHospital', e.target.value)}
                      className={inputClass()}
                    >
                      <option value="Suggest best option">Suggest best option (Recommended)</option>
                      {hospitalOptions.map((h) => (
                        <option key={h.id} value={h.name}>{h.name} — {h.city}</option>
                      ))}
                    </select>
                  </Field>

                  <Field label="Estimated Payment Method (Optional)">
                    <select
                      value={form.estimatedBudget}
                      onChange={(e) => updateField('estimatedBudget', e.target.value)}
                      className={inputClass()}
                    >
                      <option value="Self-pay">Self-pay (Out of pocket)</option>
                      <option value="Insurance">International / Domestic Insurance</option>
                      <option value="Govt. / Corporate sponsor">Govt. / Embassy / Corporate Sponsor</option>
                    </select>
                  </Field>
                </div>
              </div>
            )}

            {/* STEP 3: TRAVEL, PASSPORT & VISA */}
            {step === 3 && (
              <div className="space-y-5">
                <div className="border-b border-[var(--border-subtle)] pb-3">
                  <h2 className="text-xl font-bold text-[var(--ink-primary)]">
                    3. Travel, Passport, Visa &amp; Stay Concierge
                  </h2>
                  <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                    Tell us if you need a medical visa letter, hotel, fooding, or airport cabs.
                  </p>
                </div>

                <Field label="Patient Type" required error={errors.patientType}>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {['International', 'Domestic'].map((type) => (
                      <label
                        key={type}
                        className={`flex items-center gap-3 rounded-xl border p-3.5 cursor-pointer btn-transition ${
                          form.patientType === type
                            ? 'border-[var(--brand-primary)] bg-[var(--bg-surface-alt)]'
                            : 'border-[var(--border-subtle)] bg-white'
                        }`}
                      >
                        <input
                          type="radio"
                          name="patientType"
                          checked={form.patientType === type}
                          onChange={() => updateField('patientType', type)}
                        />
                        <div>
                          <p className="text-sm font-bold text-[var(--ink-primary)]">{type} Patient</p>
                          <p className="text-xs text-[var(--ink-muted)]">
                            {type === 'International'
                              ? 'Traveling to India from abroad'
                              : 'Residing within India'}
                          </p>
                        </div>
                      </label>
                    ))}
                  </div>
                </Field>

                {form.patientType === 'International' && (
                  <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <Field label="Valid Passport Available?" required error={errors.validPassport}>
                        <div className="flex gap-4 pt-1">
                          {['Yes', 'No'].map((opt) => (
                            <label key={opt} className="inline-flex items-center gap-2 text-sm font-medium">
                              <input
                                type="radio"
                                name="validPassport"
                                checked={form.validPassport === opt}
                                onChange={() => updateField('validPassport', opt)}
                              />
                              <span>{opt}</span>
                            </label>
                          ))}
                        </div>
                      </Field>

                      <Field label="Visa Invitation Letter Needed?" required error={errors.visaLetterNeeded}>
                        <div className="flex gap-4 pt-1">
                          {['Yes', 'No'].map((opt) => (
                            <label key={opt} className="inline-flex items-center gap-2 text-sm font-medium">
                              <input
                                type="radio"
                                name="visaLetterNeeded"
                                checked={form.visaLetterNeeded === opt}
                                onChange={() => updateField('visaLetterNeeded', opt)}
                              />
                              <span>{opt}</span>
                            </label>
                          ))}
                        </div>
                      </Field>
                    </div>

                    {form.validPassport === 'Yes' && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <Field label="Passport Number" required error={errors.passportNumber}>
                          <input
                            type="text"
                            value={form.passportNumber}
                            onChange={(e) => updateField('passportNumber', e.target.value)}
                            placeholder="Passport number"
                            className={inputClass(errors.passportNumber)}
                          />
                        </Field>
                        <Field label="Passport Expiry Date" required error={errors.passportExpiry}>
                          <input
                            type="date"
                            value={form.passportExpiry}
                            onChange={(e) => updateField('passportExpiry', e.target.value)}
                            className={inputClass(errors.passportExpiry)}
                          />
                          {form.passportExpiryWarning && (
                            <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--status-warning)]">
                              <AlertTriangle className="w-3.5 h-3.5" />
                              Expiry is under 6 months away—renewal may be required for Indian Medical Visa.
                            </p>
                          )}
                        </Field>
                      </div>
                    )}
                  </div>
                )}

                {/* Travel Dates */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-[var(--ink-secondary)]">
                      Preferred Travel Dates
                    </label>
                    <label className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--brand-primary)]">
                      <input
                        type="checkbox"
                        checked={form.travelFlexible}
                        onChange={(e) => updateField('travelFlexible', e.target.checked)}
                      />
                      <span>Flexible / ASAP</span>
                    </label>
                  </div>
                  {!form.travelFlexible && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <Field label="Earliest Arrival">
                        <input
                          type="date"
                          value={form.preferredTravelStart}
                          onChange={(e) => updateField('preferredTravelStart', e.target.value)}
                          className={inputClass()}
                        />
                      </Field>
                      <Field label="Latest Return">
                        <input
                          type="date"
                          value={form.preferredTravelEnd}
                          onChange={(e) => updateField('preferredTravelEnd', e.target.value)}
                          className={inputClass()}
                        />
                      </Field>
                    </div>
                  )}
                </div>

                {/* Accompanying Attendants */}
                <div className="space-y-3">
                  <Field label="Accompanying Attendants (0–5 for Medical Attendant Visa)">
                    <select
                      value={form.attendantsCount}
                      onChange={(e) => updateField('attendantsCount', Number(e.target.value))}
                      className="w-full sm:w-48 rounded-lg border border-[var(--border-strong)] bg-white px-3 py-2.5 text-sm"
                    >
                      {[0, 1, 2, 3, 4, 5].map((n) => (
                        <option key={n} value={n}>{n} {n === 1 ? 'Attendant' : 'Attendants'}</option>
                      ))}
                    </select>
                  </Field>

                  {form.attendantsCount > 0 && (
                    <div className="space-y-2.5">
                      {form.attendantsDetails.map((att, idx) => (
                        <div key={idx} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <input
                            type="text"
                            value={att.name}
                            onChange={(e) => {
                              const next = [...form.attendantsDetails];
                              next[idx] = { ...next[idx], name: e.target.value };
                              updateField('attendantsDetails', next);
                            }}
                            placeholder={`Attendant ${idx + 1} Full Name`}
                            className={inputClass()}
                          />
                          <input
                            type="text"
                            value={att.relation}
                            onChange={(e) => {
                              const next = [...form.attendantsDetails];
                              next[idx] = { ...next[idx], relation: e.target.value };
                              updateField('attendantsDetails', next);
                            }}
                            placeholder="Relation (e.g. Spouse, Brother)"
                            className={inputClass()}
                          />
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Concierge Services: Hotel, Fooding, Cabs */}
                <div>
                  <label className="block text-xs font-semibold text-[var(--ink-secondary)] mb-2">
                    Select Concierge Support Needed in India (Hotel, Fooding &amp; Cabs)
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    {[
                      'Airport Pickup',
                      'Hotel / Guest House',
                      'Hygienic Fooding / Meals',
                      'Local Cabs',
                      'Wheelchair Assistance',
                      'Local SIM Card',
                    ].map((srv) => (
                      <label
                        key={srv}
                        className="inline-flex items-center gap-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-xs font-semibold text-[var(--ink-primary)] cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={form.conciergeServices.includes(srv)}
                          onChange={() => toggleArrayItem('conciergeServices', srv)}
                        />
                        <span>{srv}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* STEP 4: DOCUMENT UPLOADS */}
            {step === 4 && (
              <div className="space-y-5">
                <div className="border-b border-[var(--border-subtle)] pb-3">
                  <h2 className="text-xl font-bold text-[var(--ink-primary)]">
                    4. Required Document Uploads
                  </h2>
                  <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                    Files are stored in private encrypted storage (max 10 MB each; PDF, JPG, PNG, ZIP).
                  </p>
                </div>

                <label className="flex items-center gap-2.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-3.5 text-xs font-semibold text-[var(--brand-primary)] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.deferReportsLater}
                    onChange={(e) => updateField('deferReportsLater', e.target.checked)}
                  />
                  <span>Skip uploads for now — I will share reports via WhatsApp or email after callback</span>
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <UploadBox
                    title="Recent Medical Reports *"
                    subtitle="Lab tests, biopsy, blood work (PDF, JPG, PNG)"
                    error={errors.recent_medical_reports}
                    onFiles={(files) => handleFileAdd('recent_medical_reports', files)}
                  />
                  <UploadBox
                    title="Imaging Scans (MRI / CT / X-ray)"
                    subtitle="PDF, JPG, ZIP (or paste cloud DICOM link below)"
                    onFiles={(files) => handleFileAdd('imaging_scans', files)}
                  />
                  <UploadBox
                    title="Prescriptions / Discharge Note"
                    subtitle="Latest doctor notes or medication list"
                    onFiles={(files) => handleFileAdd('prescriptions_discharge', files)}
                  />
                  {form.patientType === 'International' && (
                    <UploadBox
                      title="Passport Bio Page Copy"
                      subtitle="Required for hospital visa invitation letter"
                      error={errors.passport_bio_page}
                      onFiles={(files) => handleFileAdd('passport_bio_page', files)}
                    />
                  )}
                  {form.attendantsCount > 0 && (
                    <UploadBox
                      title="Attendant Passport Copy"
                      subtitle="Only if attendant travels for treatment"
                      onFiles={(files) => handleFileAdd('attendant_passport', files)}
                    />
                  )}
                  <UploadBox
                    title="Insurance / Sponsor Letter"
                    subtitle="Policy card or embassy authorization letter"
                    onFiles={(files) => handleFileAdd('insurance_sponsor_letter', files)}
                  />
                </div>

                <Field label="Cloud DICOM / Google Drive Link for Large Scans (Optional)">
                  <input
                    type="url"
                    value={form.imagingCloudLink}
                    onChange={(e) => updateField('imagingCloudLink', e.target.value)}
                    placeholder="https://drive.google.com/..."
                    className={inputClass()}
                  />
                </Field>

                {/* Attached Files List */}
                {documents.length > 0 && (
                  <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-2">
                    <p className="text-xs font-bold text-[var(--ink-primary)]">
                      Attached Files ({documents.length})
                    </p>
                    {documents.map((doc) => (
                      <div
                        key={doc.id}
                        className="flex items-center justify-between gap-3 rounded-lg bg-white border border-[var(--border-subtle)] px-3 py-2 text-xs"
                      >
                        <div className="min-w-0">
                          <p className="font-semibold text-[var(--ink-primary)] truncate">{doc.name}</p>
                          <p className="text-[var(--ink-muted)]">
                            {doc.documentType.replace(/_/g, ' ')} · {(doc.size / 1024 / 1024).toFixed(2)} MB
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeDocument(doc.id)}
                          aria-label={`Remove ${doc.name}`}
                          className="text-[var(--status-danger)] hover:opacity-80 p-1"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* STEP 5: CONSENT & VERIFICATION */}
            {step === 5 && (
              <div className="space-y-5">
                <div className="border-b border-[var(--border-subtle)] pb-3">
                  <h2 className="text-xl font-bold text-[var(--ink-primary)]">
                    5. Consent, Privacy &amp; Human Verification
                  </h2>
                  <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                    Explicit timestamped consent before storing medical files or sharing with partner hospitals.
                  </p>
                </div>

                <div className="space-y-3">
                  <label className="flex items-start gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.consentPrivacy}
                      onChange={(e) => updateField('consentPrivacy', e.target.checked)}
                      className="mt-1"
                    />
                    <span className="text-sm text-[var(--ink-primary)]">
                      <strong>
                        <Link to="/privacy" target="_blank" className="text-[var(--brand-primary)] underline">
                          Privacy Policy
                        </Link>{' '}
                        &amp;{' '}
                        <Link to="/terms" target="_blank" className="text-[var(--brand-primary)] underline">
                          Terms &amp; Conditions
                        </Link>{' '}
                        *
                      </strong>{' '}
                      — I agree to MedBridge India storing my inquiry securely in encrypted PostgreSQL storage.
                    </span>
                  </label>
                  {errors.consentPrivacy && <p className="text-xs font-semibold text-[var(--status-danger)]">{errors.consentPrivacy}</p>}

                  <label className="flex items-start gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.consentMedicalSharing}
                      onChange={(e) => updateField('consentMedicalSharing', e.target.checked)}
                      className="mt-1"
                    />
                    <span className="text-sm text-[var(--ink-primary)]">
                      <strong>Medical Record Sharing *</strong> — I authorize sharing my reports with accredited partner hospitals &amp; doctors for treatment evaluation.
                    </span>
                  </label>
                  {errors.consentMedicalSharing && <p className="text-xs font-semibold text-[var(--status-danger)]">{errors.consentMedicalSharing}</p>}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[var(--ink-secondary)] mb-2">
                    Contact Permission (How should our coordinator reach you?) *
                  </label>
                  <div className="flex flex-wrap gap-3">
                    {['Phone Call', 'WhatsApp', 'Email'].map((ch) => (
                      <label
                        key={ch}
                        className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-white px-3.5 py-2 text-xs font-semibold cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={form.contactPermissions.includes(ch)}
                          onChange={() => toggleArrayItem('contactPermissions', ch)}
                        />
                        <span>{ch}</span>
                      </label>
                    ))}
                  </div>
                  {errors.contactPermissions && <p className="mt-1 text-xs font-semibold text-[var(--status-danger)]">{errors.contactPermissions}</p>}
                </div>

                {/* Human Verification */}
                <div className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface-alt)] p-4">
                  <Field
                    label={`Human Verification: What is ${captcha.a} + ${captcha.b}?`}
                    required
                    error={errors.botAnswer}
                  >
                    <input
                      type="number"
                      value={form.botAnswer}
                      onChange={(e) => updateField('botAnswer', e.target.value)}
                      placeholder="Enter answer"
                      className="w-44 rounded-lg border border-[var(--border-strong)] bg-white px-3.5 py-2 text-sm font-semibold"
                    />
                  </Field>
                </div>
              </div>
            )}
          </MotionStepPanel>

          {/* Navigation Footer */}
          <div className="mt-8 pt-5 border-t border-[var(--border-subtle)] flex items-center justify-between gap-3">
            {step > 1 ? (
              <button
                type="button"
                onClick={handlePrev}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-white px-4 py-2.5 text-sm font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-surface)] btn-transition"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Previous</span>
              </button>
            ) : (
              <div className="inline-flex items-center gap-2 text-xs text-[var(--ink-muted)]">
                <PhoneCall className="w-4 h-4 text-[var(--brand-primary)]" />
                <span>24/7 Coordinator Callback</span>
              </div>
            )}

            {step < 5 ? (
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--brand-primary)] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[var(--brand-primary-hover)] shadow-sm btn-transition"
              >
                <span>Continue</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-xl bg-[var(--brand-accent)] px-6 py-3 text-sm font-bold text-white hover:bg-[var(--brand-accent-hover)] disabled:opacity-60 shadow-sm btn-transition"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Submitting Inquiry...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    <span>Submit &amp; Get Reference ID</span>
                  </>
                )}
              </button>
            )}
          </div>
        </form>
      </div>
    </main>
  );
}

function inputClass(hasError) {
  return `w-full rounded-lg border px-3.5 py-2.5 text-sm text-[var(--ink-primary)] bg-white placeholder:text-[var(--ink-muted)] ${
    hasError ? 'border-[var(--status-danger)] bg-[var(--status-danger-bg)]' : 'border-[var(--border-strong)]'
  }`;
}

function Field({ label, required, error, children }) {
  const enhancedChildren = React.Children.map(children, (child) => {
    if (React.isValidElement(child) && (child.type === 'input' || child.type === 'select' || child.type === 'textarea')) {
      return React.cloneElement(child, { 'aria-invalid': Boolean(error) || undefined });
    }
    return child;
  });

  return (
    <div>
      <label className="block text-xs font-semibold text-[var(--ink-secondary)] mb-1.5">
        {label} {required && <span className="text-[var(--brand-accent)]">*</span>}
      </label>
      {enhancedChildren}
      {error && <p className="mt-1 text-xs font-semibold text-[var(--status-danger)]">{error}</p>}
    </div>
  );
}

function UploadBox({ title, subtitle, error, onFiles }) {
  return (
    <label
      className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-4 text-center cursor-pointer btn-transition ${
        error
          ? 'border-[var(--status-danger)] bg-[var(--status-danger-bg)]'
          : 'border-[var(--border-strong)] bg-[var(--bg-surface)] hover:border-[var(--brand-primary)]'
      }`}
    >
      <UploadCloud className="w-6 h-6 text-[var(--brand-primary)] mb-1.5" />
      <span className="text-xs font-bold text-[var(--ink-primary)]">{title}</span>
      <span className="text-[0.72rem] text-[var(--ink-muted)] mt-0.5">{subtitle}</span>
      <input
        type="file"
        multiple
        accept=".pdf,.jpg,.jpeg,.png,.zip"
        className="sr-only"
        onChange={(e) => {
          if (e.target.files?.length) {
            onFiles(e.target.files);
            e.target.value = '';
          }
        }}
      />
      {error && <span className="mt-1.5 text-[0.72rem] font-semibold text-[var(--status-danger)]">{error}</span>}
    </label>
  );
}
