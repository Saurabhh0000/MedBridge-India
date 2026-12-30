import { createClient } from '@supabase/supabase-js';
import { PARTNER_HOSPITALS, VERIFIED_DOCTORS } from '../data/medicalData';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    !supabaseUrl.includes('your-project-id') &&
    !supabaseAnonKey.includes('your-anon-public-key')
);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: { persistSession: false },
    })
  : null;

const LOCAL_STORAGE_KEY = 'medbridge_inquiries_v1';

function generateLocalReferenceId() {
  const now = new Date();
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, '0');
  const d = String(now.getUTCDate()).padStart(2, '0');
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `MC-IN-${y}${m}${d}-${rand}`;
}

function getLocalInquiries() {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveLocalInquiry(record) {
  const list = getLocalInquiries();
  const updated = [record, ...list.filter((item) => item.reference_id !== record.reference_id)];
  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated));
}

/**
 * Submit a complete 5-step patient inquiry to Supabase PostgreSQL + Storage
 * (or graceful local persistence when Supabase env vars are not yet configured).
 */
export async function submitPatientInquiry(formData, uploadedFiles = []) {
  const submittedAt = new Date().toISOString();
  const localRef = generateLocalReferenceId();

  const payload = {
    is_draft: false,
    full_name: formData.fullName.trim(),
    date_of_birth: formData.dateOfBirth,
    calculated_age: Number(formData.calculatedAge),
    gender: formData.gender,
    nationality: formData.nationality,
    residence_country: formData.residenceCountry,
    residence_city: formData.residenceCity.trim(),
    preferred_language: formData.preferredLanguage,
    phone_country_code: formData.phoneCountryCode,
    mobile_number: formData.mobileNumber.trim(),
    whatsapp_same: Boolean(formData.whatsappSame),
    whatsapp_number: formData.whatsappSame
      ? `${formData.phoneCountryCode} ${formData.mobileNumber.trim()}`
      : formData.whatsappNumber.trim(),
    email: formData.email.trim().toLowerCase(),
    emergency_contact_name: formData.emergencyName.trim(),
    emergency_contact_relation: formData.emergencyRelation.trim(),
    emergency_contact_phone: formData.emergencyPhone.trim(),

    medical_specialty: formData.medicalSpecialty,
    condition_procedure: formData.conditionProcedure.trim(),
    symptoms_history: formData.symptomsHistory.trim(),
    existing_diagnosis: formData.existingDiagnosis.trim() || null,
    past_conditions: formData.pastConditions,
    past_conditions_notes: formData.pastConditionsNotes.trim() || null,
    current_medications: formData.currentMedications.trim() || null,
    known_allergies: formData.knownAllergies.trim(),
    preferred_hospital: formData.preferredHospital || 'Suggest best option',
    estimated_budget: formData.estimatedBudget || null,

    patient_type: formData.patientType,
    valid_passport: formData.patientType === 'International' ? formData.validPassport === 'Yes' : null,
    passport_number:
      formData.patientType === 'International' && formData.validPassport === 'Yes'
        ? formData.passportNumber.trim()
        : null,
    passport_expiry:
      formData.patientType === 'International' && formData.validPassport === 'Yes' && formData.passportExpiry
        ? formData.passportExpiry
        : null,
    passport_expiry_warning: Boolean(formData.passportExpiryWarning),
    visa_letter_needed: formData.patientType === 'International' ? formData.visaLetterNeeded === 'Yes' : false,
    preferred_travel_start: !formData.travelFlexible && formData.preferredTravelStart ? formData.preferredTravelStart : null,
    preferred_travel_end: !formData.travelFlexible && formData.preferredTravelEnd ? formData.preferredTravelEnd : null,
    travel_flexible: Boolean(formData.travelFlexible),
    attendants_count: Number(formData.attendantsCount || 0),
    attendants_details: formData.attendantsDetails || [],
    concierge_services: formData.conciergeServices || [],

    consent_privacy: Boolean(formData.consentPrivacy),
    consent_medical_sharing: Boolean(formData.consentMedicalSharing),
    contact_permissions: formData.contactPermissions || [],
    consent_version: 'v1.0-2026',
    submitted_at: submittedAt,
  };

  if (isSupabaseConfigured && supabase) {
    const inquiryId = crypto.randomUUID();
    const { error } = await supabase
      .from('patient_inquiries')
      .insert([{ id: inquiryId, ...payload, reference_id: localRef }]);

    if (error) {
      throw new Error(error.message || 'Unable to save inquiry to Supabase.');
    }

    // Upload files to private bucket 'patient-documents' & record metadata
    for (const doc of uploadedFiles) {
      let storagePath = null;
      if (doc.file) {
        const safeName = doc.file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
        const path = `${localRef}/${doc.documentType}/${Date.now()}_${safeName}`;
        const { error: uploadError } = await supabase.storage
          .from('patient-documents')
          .upload(path, doc.file, { contentType: doc.file.type, upsert: false });

        if (uploadError) {
          throw new Error(`Document upload failed (${doc.file.name}): ${uploadError.message}`);
        }
        storagePath = path;
      }

      const { error: metaError } = await supabase.from('patient_documents').insert([
        {
          inquiry_id: inquiryId,
          document_type: doc.documentType,
          file_name: doc.file ? doc.file.name : 'Cloud Scan Link',
          mime_type: doc.file ? doc.file.type : 'text/uri-list',
          file_size_bytes: doc.file ? doc.file.size : 0,
          storage_path: storagePath,
          cloud_link: doc.cloudLink || null,
        },
      ]);

      if (metaError) {
        throw new Error(`Failed to record document metadata: ${metaError.message}`);
      }
    }

    return {
      mode: 'supabase',
      reference_id: localRef,
      status: 'New',
      submitted_at: submittedAt,
      patient_name: payload.full_name,
      email: payload.email,
      medical_specialty: payload.medical_specialty,
      condition_procedure: payload.condition_procedure,
      preferred_hospital: payload.preferred_hospital,
      concierge_services: payload.concierge_services,
    };
  }

  // Local fallback mode when Supabase credentials are not configured
  await new Promise((resolve) => setTimeout(resolve, 900));
  const record = {
    mode: 'local',
    reference_id: localRef,
    status: 'New',
    submitted_at: submittedAt,
    patient_name: payload.full_name,
    email: payload.email,
    medical_specialty: payload.medical_specialty,
    condition_procedure: payload.condition_procedure,
    preferred_hospital: payload.preferred_hospital,
    concierge_services: payload.concierge_services,
    documents_count: uploadedFiles.length,
    payload,
  };
  saveLocalInquiry(record);
  return record;
}

/**
 * Look up an inquiry status by Reference ID + Email
 */
export async function lookupInquiryStatus(referenceId, email) {
  const cleanRef = referenceId.trim().toUpperCase();
  const cleanEmail = email.trim().toLowerCase();

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.rpc('lookup_inquiry_status', {
      p_reference_id: cleanRef,
      p_email: cleanEmail,
    });
    if (error) {
      throw new Error(error.message);
    }
    return data && data.length > 0 ? { ...data[0], mode: 'supabase' } : null;
  }

  await new Promise((resolve) => setTimeout(resolve, 650));
  const local = getLocalInquiries();
  const match = local.find(
    (item) => item.reference_id.toUpperCase() === cleanRef && item.email.toLowerCase() === cleanEmail
  );
  return match || null;
}

/**
 * Fetch active partner hospitals from Supabase PostgreSQL
 */
export async function fetchActiveHospitals() {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('hospitals')
      .select('*')
      .eq('is_active', true)
      .order('created_at', { ascending: true });

    if (!error && data) {
      return data.map((h) => ({
        id: h.id,
        name: h.name,
        city: h.city,
        accreditation: h.accreditation || ['NABH'],
        specialties: h.specialties || [],
        startingUsd: h.starting_package_usd ? `$${Number(h.starting_package_usd).toLocaleString()}` : 'On Request',
        turnaround: '24h treatment plan',
        summary: h.summary,
      }));
    }
  }
  return PARTNER_HOSPITALS;
}

/**
 * Fetch active Indian specialist doctors
 */
export async function fetchActiveDoctors() {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('doctors')
      .select('*')
      .eq('is_active', true)
      .order('created_at', { ascending: true });

    if (!error && data) {
      return data;
    }
  }
  return VERIFIED_DOCTORS;
}

/**
 * Fetch booked consultation slots for a specific doctor & date
 */
export async function fetchBookedSlots(doctorId, bookingDate) {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('doctor_consultations')
      .select('booking_slot')
      .eq('doctor_id', doctorId)
      .eq('booking_date', bookingDate)
      .neq('status', 'Cancelled');

    if (!error && data) {
      return data.map((row) => row.booking_slot);
    }
  }
  try {
    const raw = localStorage.getItem('medbridge_consultations_v1');
    const list = raw ? JSON.parse(raw) : [];
    return list
      .filter((c) => c.doctor_id === doctorId && c.booking_date === bookingDate && c.status !== 'Cancelled')
      .map((c) => c.booking_slot);
  } catch {
    return [];
  }
}

/**
 * Book a real-time doctor consultation slot
 */
export async function bookDoctorConsultation(payload) {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('doctor_consultations').insert([payload]);
    if (error) {
      if (error.code === '23505') {
        throw new Error('This time slot was just booked by another patient. Please choose another slot.');
      }
      throw new Error(error.message || 'Unable to book consultation.');
    }
    return { mode: 'supabase', ...payload };
  }

  await new Promise((resolve) => setTimeout(resolve, 500));
  const raw = localStorage.getItem('medbridge_consultations_v1');
  const list = raw ? JSON.parse(raw) : [];
  const exists = list.some(
    (c) =>
      c.doctor_id === payload.doctor_id &&
      c.booking_date === payload.booking_date &&
      c.booking_slot === payload.booking_slot &&
      c.status !== 'Cancelled'
  );
  if (exists) {
    throw new Error('This time slot is already booked. Please choose another time.');
  }
  localStorage.setItem(
    'medbridge_consultations_v1',
    JSON.stringify([{ id: crypto.randomUUID(), status: 'Scheduled', created_at: new Date().toISOString(), ...payload }, ...list])
  );
  return { mode: 'local', ...payload };
}
