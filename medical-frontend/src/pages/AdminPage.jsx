import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  ShieldCheck,
  LogOut,
  Lock,
  Search,
  RefreshCw,
  PhoneCall,
  Mail,
  Loader2,
  Inbox,
  LayoutDashboard,
  Clock,
  Plane,
  Building2,
  Menu,
  X,
  FileText,
  ExternalLink,
  AlertTriangle,
  MessageSquare,
  ArrowLeft,
  UserCheck,
  Plus,
  Pencil,
  Trash2,
  Stethoscope,
  CalendarCheck,
  Users,
  CheckCircle2,
  LayoutGrid,
  List,
  UploadCloud,
} from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { MEDICAL_SPECIALTIES } from '../data/medicalData';
import { BrandLogo } from '../components/BrandLogo';
import { ClinicalLoader, EmptyState } from '../components/UiStates';

const STATUS_OPTIONS = ['New', 'Under Review', 'Quote Sent', 'Visa Processing', 'Confirmed'];
const CONSULT_STATUS_OPTIONS = ['Scheduled', 'Completed', 'Cancelled'];

const STATUS_BADGE = {
  New: 'bg-[#fef5e7] text-[#b45309] border-[#f5d08a]',
  'Under Review': 'bg-[#e9f3f5] text-[#0b5563] border-[#b0cbd0]',
  'Quote Sent': 'bg-[#eef2ff] text-[#3730a3] border-[#c7d2fe]',
  'Visa Processing': 'bg-[#fdf2f8] text-[#9d174d] border-[#fbcfe8]',
  Confirmed: 'bg-[#eaf6ef] text-[#157347] border-[#a7e0bf]',
};

const BLANK_HOSPITAL = {
  id: null,
  name: '',
  city: '',
  accreditation: ['JCI', 'NABH'],
  specialtiesText: 'Cardiology, Orthopedics, Oncology',
  startingPackageUsd: '4000',
  bedsCount: '450',
  summary: '',
};

const BLANK_DOCTOR = {
  id: null,
  full_name: '',
  specialty: 'Cardiology & Cardiac Surgery',
  hospital_name: '',
  city: '',
  experience_years: '12',
  consultation_fee_usd: '30',
  slotsText: '10:00 AM IST, 12:30 PM IST, 03:00 PM IST, 05:30 PM IST',
  languagesText: 'English, Hindi',
  bio: '',
  profile_image_url: '',
};

export function AdminPage() {
  const [session, setSession] = useState(null);
  const [authChecking, setAuthChecking] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [activeTab, setActiveTab] = useState('all'); // all | callback | visa | hospitals | doctors
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [viewMode, setViewMode] = useState('list'); // 'list' | 'grid'

  const [inquiries, setInquiries] = useState([]);
  const [hospitals, setHospitals] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [consultations, setConsultations] = useState([]);

  const [loadingList, setLoadingList] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [patientTypeFilter, setPatientTypeFilter] = useState('All');

  // Case detail drawer
  const [selectedCase, setSelectedCase] = useState(null);
  const [caseDocs, setCaseDocs] = useState([]);
  const [caseHistory, setCaseHistory] = useState([]);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [statusNote, setStatusNote] = useState('');
  const [updatingId, setUpdatingId] = useState(null);

  // Hospital CRUD modal
  const [showHospitalModal, setShowHospitalModal] = useState(false);
  const [savingHospital, setSavingHospital] = useState(false);
  const [hospitalForm, setHospitalForm] = useState(BLANK_HOSPITAL);

  // Doctor CRUD modal
  const [showDoctorModal, setShowDoctorModal] = useState(false);
  const [savingDoctor, setSavingDoctor] = useState(false);
  const [uploadingDoctorPhoto, setUploadingDoctorPhoto] = useState(false);
  const [doctorForm, setDoctorForm] = useState(BLANK_DOCTOR);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setAuthChecking(false);
      return;
    }

    supabase.auth.getSession().then(({ data }) => {
      setSession(data?.session || null);
      setAuthChecking(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  const fetchData = async () => {
    if (!supabase) return;
    setLoadingList(true);
    try {
      const [inqRes, hospRes, docRes, consultRes] = await Promise.all([
        supabase.from('patient_inquiries').select('*').order('submitted_at', { ascending: false }),
        supabase.from('hospitals').select('*').order('created_at', { ascending: true }),
        supabase.from('doctors').select('*').order('created_at', { ascending: true }),
        supabase
          .from('doctor_consultations')
          .select('*, doctors(full_name, specialty, hospital_name)')
          .order('booking_date', { ascending: false }),
      ]);

      if (inqRes.error) throw inqRes.error;
      if (hospRes.error) throw hospRes.error;

      setInquiries(inqRes.data || []);
      setHospitals(hospRes.data || []);
      setDoctors(docRes.data || []);
      setConsultations(consultRes.data || []);
    } catch (err) {
      toast.error(err.message || 'Failed to load dashboard data.');
    } finally {
      setLoadingList(false);
    }
  };

  useEffect(() => {
    if (session) {
      fetchData();
    }
  }, [session]);

  const openCaseDetails = async (inquiry) => {
    setSelectedCase(inquiry);
    setStatusNote('');
    setLoadingDetails(true);
    try {
      const [docsRes, histRes] = await Promise.all([
        supabase.from('patient_documents').select('*').eq('inquiry_id', inquiry.id),
        supabase
          .from('inquiry_status_history')
          .select('*')
          .eq('inquiry_id', inquiry.id)
          .order('changed_at', { ascending: false }),
      ]);

      const docs = docsRes.data || [];
      const docsWithUrls = await Promise.all(
        docs.map(async (d) => {
          if (!d.storage_path) return d;
          const { data } = await supabase.storage
            .from('patient-documents')
            .createSignedUrl(d.storage_path, 300);
          return { ...d, signedUrl: data?.signedUrl || null };
        })
      );

      setCaseDocs(docsWithUrls);
      setCaseHistory(histRes.data || []);
    } catch {
      toast.error('Could not load case documents or history.');
    } finally {
      setLoadingDetails(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@') || !password) {
      toast.error('Enter a valid coordinator email (with @) and password.');
      return;
    }
    if (!supabase) {
      toast.error('Configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in medical-frontend/.env first.');
      return;
    }

    setLoggingIn(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) throw error;
      toast.success('Signed in to Admin Dashboard');
    } catch (err) {
      toast.error(err.message || 'Invalid credentials');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    if (supabase) {
      await supabase.auth.signOut();
      setInquiries([]);
      setSelectedCase(null);
      toast('Signed out.');
    }
  };

  // CASE UPDATE & DELETE
  const handleStatusChange = async (inquiryId, nextStatus) => {
    setUpdatingId(inquiryId);
    try {
      const { error } = await supabase
        .from('patient_inquiries')
        .update({ status: nextStatus })
        .eq('id', inquiryId);
      if (error) throw error;

      const noteText = statusNote.trim() || `Updated to ${nextStatus} by ${session?.user?.email || 'coordinator'}`;
      await supabase.from('inquiry_status_history').insert([
        {
          inquiry_id: inquiryId,
          status: nextStatus,
          note: noteText,
        },
      ]);

      setInquiries((prev) =>
        prev.map((item) => (item.id === inquiryId ? { ...item, status: nextStatus } : item))
      );
      if (selectedCase?.id === inquiryId) {
        setSelectedCase((prev) => ({ ...prev, status: nextStatus }));
        setCaseHistory((prev) => [
          { id: Date.now(), status: nextStatus, note: noteText, changed_at: new Date().toISOString() },
          ...prev,
        ]);
        setStatusNote('');
      }
      toast.success(`Status updated to "${nextStatus}"`);
    } catch (err) {
      toast.error(err.message || 'Unable to update status');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDeleteInquiry = async (inquiry) => {
    if (!window.confirm(`Delete patient case ${inquiry.reference_id} (${inquiry.full_name})?`)) return;
    try {
      const { error } = await supabase.from('patient_inquiries').delete().eq('id', inquiry.id);
      if (error) throw error;
      setInquiries((prev) => prev.filter((i) => i.id !== inquiry.id));
      if (selectedCase?.id === inquiry.id) setSelectedCase(null);
      toast.success(`Deleted case ${inquiry.reference_id}`);
    } catch (err) {
      toast.error(err.message || 'Failed to delete inquiry.');
    }
  };

  // HOSPITAL CRUD
  const handleSaveHospital = async (e) => {
    e.preventDefault();
    if (!hospitalForm.name.trim() || !hospitalForm.city.trim() || !hospitalForm.summary.trim()) {
      toast.error('Hospital name, city, and summary are required.');
      return;
    }
    const specialties = hospitalForm.specialtiesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (specialties.length === 0) {
      toast.error('Enter at least one specialty (comma-separated).');
      return;
    }

    setSavingHospital(true);
    try {
      const payload = {
        name: hospitalForm.name.trim(),
        city: hospitalForm.city.trim(),
        accreditation: hospitalForm.accreditation.length ? hospitalForm.accreditation : ['NABH'],
        specialties,
        starting_package_usd: hospitalForm.startingPackageUsd ? Number(hospitalForm.startingPackageUsd) : null,
        beds_count: hospitalForm.bedsCount ? Number(hospitalForm.bedsCount) : 300,
        summary: hospitalForm.summary.trim(),
        is_active: true,
      };

      if (hospitalForm.id) {
        const { data, error } = await supabase
          .from('hospitals')
          .update(payload)
          .eq('id', hospitalForm.id)
          .select('*')
          .single();
        if (error) throw error;
        setHospitals((prev) => prev.map((h) => (h.id === data.id ? data : h)));
        toast.success(`${data.name} updated!`);
      } else {
        const { data, error } = await supabase.from('hospitals').insert([payload]).select('*').single();
        if (error) throw error;
        setHospitals((prev) => [...prev, data]);
        toast.success(`${data.name} added & published to Home Page!`);
      }

      setShowHospitalModal(false);
      setHospitalForm(BLANK_HOSPITAL);
    } catch (err) {
      toast.error(err.message || 'Failed to save hospital.');
    } finally {
      setSavingHospital(false);
    }
  };

  const handleDeleteHospital = async (hospital) => {
    if (!window.confirm(`Delete ${hospital.name}? It will be removed from the Home Page immediately.`)) return;
    try {
      const { error } = await supabase.from('hospitals').delete().eq('id', hospital.id);
      if (error) throw error;
      setHospitals((prev) => prev.filter((h) => h.id !== hospital.id));
      toast.success(`${hospital.name} deleted.`);
    } catch (err) {
      toast.error(err.message || 'Failed to delete hospital.');
    }
  };

  // DOCTOR CRUD
  const handleSaveDoctor = async (e) => {
    e.preventDefault();
    if (!doctorForm.full_name.trim() || !doctorForm.hospital_name.trim() || !doctorForm.city.trim() || !doctorForm.bio.trim()) {
      toast.error('Doctor name, hospital, city, and bio are required.');
      return;
    }
    const available_slots = doctorForm.slotsText.split(',').map((s) => s.trim()).filter(Boolean);
    const languages = doctorForm.languagesText.split(',').map((s) => s.trim()).filter(Boolean);
    if (available_slots.length === 0) {
      toast.error('Provide at least one consultation time slot (e.g. 10:00 AM IST).');
      return;
    }

    setSavingDoctor(true);
    try {
      const payload = {
        full_name: doctorForm.full_name.trim(),
        specialty: doctorForm.specialty,
        hospital_name: doctorForm.hospital_name.trim(),
        city: doctorForm.city.trim(),
        experience_years: Number(doctorForm.experience_years) || 10,
        consultation_fee_usd: Number(doctorForm.consultation_fee_usd) || 30,
        available_slots,
        languages: languages.length ? languages : ['English', 'Hindi'],
        bio: doctorForm.bio.trim(),
        profile_image_url: doctorForm.profile_image_url || null,
        is_active: true,
      };

      if (doctorForm.id) {
        const { data, error } = await supabase
          .from('doctors')
          .update(payload)
          .eq('id', doctorForm.id)
          .select('*')
          .single();
        if (error) throw error;
        setDoctors((prev) => prev.map((d) => (d.id === data.id ? data : d)));
        toast.success(`${data.full_name} updated!`);
      } else {
        const { data, error } = await supabase.from('doctors').insert([payload]).select('*').single();
        if (error) throw error;
        setDoctors((prev) => [...prev, data]);
        toast.success(`${data.full_name} added to real-time consultation desk!`);
      }

      setShowDoctorModal(false);
      setDoctorForm(BLANK_DOCTOR);
    } catch (err) {
      toast.error(err.message || 'Failed to save doctor.');
    } finally {
      setSavingDoctor(false);
    }
  };

  const handleDeleteDoctor = async (doc) => {
    if (!window.confirm(`Delete ${doc.full_name}?`)) return;
    try {
      const { error } = await supabase.from('doctors').delete().eq('id', doc.id);
      if (error) throw error;
      setDoctors((prev) => prev.filter((d) => d.id !== doc.id));
      toast.success(`${doc.full_name} deleted.`);
    } catch (err) {
      toast.error(err.message || 'Failed to delete doctor.');
    }
  };

  const handleDoctorPhotoUpload = async (file) => {
    if (!file) return;
    const allowed = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowed.includes(file.type)) {
      toast.error('Please upload a JPG, PNG, or WEBP image.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Doctor photo must be under 5 MB.');
      return;
    }

    setUploadingDoctorPhoto(true);
    try {
      const ext = file.name.split('.').pop() || 'jpg';
      const path = `doctors/${Date.now()}_${Math.random().toString(36).slice(2, 8)}.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from('doctor-avatars')
        .upload(path, file, { contentType: file.type, upsert: true });

      if (uploadError) throw uploadError;

      const { data } = supabase.storage.from('doctor-avatars').getPublicUrl(path);
      setDoctorForm((p) => ({ ...p, profile_image_url: data.publicUrl }));
      toast.success('Doctor profile picture uploaded!');
    } catch (err) {
      toast.error(err.message || 'Failed to upload doctor picture.');
    } finally {
      setUploadingDoctorPhoto(false);
    }
  };

  // CONSULTATION STATUS & DELETE
  const handleConsultStatus = async (consultId, nextStatus) => {
    try {
      const { error } = await supabase
        .from('doctor_consultations')
        .update({ status: nextStatus })
        .eq('id', consultId);
      if (error) throw error;
      setConsultations((prev) => prev.map((c) => (c.id === consultId ? { ...c, status: nextStatus } : c)));
      toast.success(`Consultation marked as ${nextStatus}`);
    } catch (err) {
      toast.error(err.message || 'Unable to update consultation.');
    }
  };

  const handleDeleteConsult = async (consultId) => {
    if (!window.confirm('Delete this consultation booking?')) return;
    try {
      const { error } = await supabase.from('doctor_consultations').delete().eq('id', consultId);
      if (error) throw error;
      setConsultations((prev) => prev.filter((c) => c.id !== consultId));
      toast.success('Consultation booking deleted.');
    } catch (err) {
      toast.error(err.message || 'Failed to delete booking.');
    }
  };

  const stats = useMemo(() => {
    return {
      total: inquiries.length,
      newCount: inquiries.filter((i) => i.status === 'New').length,
      consultCount: consultations.filter((c) => c.status === 'Scheduled').length,
      confirmedCount: inquiries.filter((i) => i.status === 'Confirmed').length,
      visaCount: inquiries.filter((i) => i.patient_type === 'International' && i.visa_letter_needed).length,
    };
  }, [inquiries, consultations]);

  const filteredInquiries = useMemo(() => {
    return inquiries.filter((item) => {
      if (activeTab === 'callback' && item.status !== 'New') return false;
      if (activeTab === 'visa' && item.patient_type !== 'International') return false;
      if (statusFilter !== 'All' && item.status !== statusFilter) return false;
      if (patientTypeFilter !== 'All' && item.patient_type !== patientTypeFilter) return false;

      const q = searchQuery.trim().toLowerCase();
      if (!q) return true;
      return (
        item.reference_id.toLowerCase().includes(q) ||
        item.full_name.toLowerCase().includes(q) ||
        item.medical_specialty.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        (item.nationality || '').toLowerCase().includes(q)
      );
    });
  }, [inquiries, activeTab, statusFilter, patientTypeFilter, searchQuery]);

  if (authChecking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--bg-surface)]">
        <ClinicalLoader label="Verifying coordinator session..." />
      </div>
    );
  }

  if (!session) {
    return (
      <div className="min-h-screen flex flex-col justify-between bg-[var(--bg-surface)] p-4 sm:p-8">
        <div className="flex items-center justify-between max-w-5xl w-full mx-auto">
          <BrandLogo />
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--brand-primary)] hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Public Website</span>
          </Link>
        </div>

        <div className="max-w-md w-full mx-auto my-8 rounded-2xl border border-[var(--border-subtle)] bg-white p-6 sm:p-8 shadow-[var(--shadow-md)] space-y-6">
          <div className="text-center space-y-2">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--bg-surface-alt)] text-[var(--brand-primary)]">
              <Lock className="w-5 h-5" />
            </div>
            <h1 className="font-display text-3xl text-[var(--ink-primary)]">
              Admin Operations Portal
            </h1>
            <p className="text-xs text-[var(--ink-secondary)]">
              Authorized medical coordinators only. Sign in with your Supabase Auth credentials.
            </p>
          </div>

          {!isSupabaseConfigured && (
            <div className="rounded-xl border border-[var(--status-warning)] bg-[var(--status-warning-bg)] p-3.5 text-xs text-[var(--status-warning)]">
              Configure <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> in{' '}
              <code>medical-frontend/.env</code> first.
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="admin-email" className="block text-xs font-semibold text-[var(--ink-secondary)] mb-1.5">
                Coordinator Email
              </label>
              <input
                id="admin-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="coordinator@medbridgeindia.org"
                className="w-full rounded-lg border border-[var(--border-strong)] bg-white px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label htmlFor="admin-password" className="block text-xs font-semibold text-[var(--ink-secondary)] mb-1.5">
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-lg border border-[var(--border-strong)] bg-white px-3.5 py-2.5 text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={loggingIn}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--brand-primary)] px-4 py-3 text-sm font-semibold text-white hover:bg-[var(--brand-primary-hover)] disabled:opacity-60 btn-transition"
            >
              {loggingIn ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Signing in...</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4" />
                  <span>Sign In to Admin Dashboard</span>
                </>
              )}
            </button>
          </form>
        </div>

        <p className="text-center text-xs text-[var(--ink-muted)]">
          MedBridge India Internal Coordinator Portal · Encrypted RLS Access
        </p>
      </div>
    );
  }

  const navItems = [
    { id: 'all', label: 'All Patient Cases', icon: LayoutDashboard, count: stats.total },
    { id: 'callback', label: 'Needs Callback', icon: Clock, count: stats.newCount },
    { id: 'visa', label: 'Visa & Travel Desk', icon: Plane, count: stats.visaCount },
    { id: 'doctors', label: 'Doctors & Bookings', icon: Stethoscope, count: doctors.length },
    { id: 'hospitals', label: 'Partner Hospitals', icon: Building2, count: hospitals.length },
  ];

  return (
    <div className="min-h-screen flex bg-[var(--bg-surface)]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col bg-[#09353e] text-white shrink-0">
        <div className="p-5 border-b border-[#144a55]">
          <BrandLogo variant="dark" size="sm" />
          <p className="mt-2 text-[0.7rem] font-semibold uppercase tracking-wider text-[#5eead4]">
            Admin Operations
          </p>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium btn-transition ${
                  active
                    ? 'bg-[#127c8e] text-white shadow-sm'
                    : 'text-[#b9d6dc] hover:bg-[#0e4450] hover:text-white'
                }`}
              >
                <span className="inline-flex items-center gap-2.5">
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </span>
                <span className="rounded-full bg-[#09353e]/60 px-2 py-0.5 text-xs font-bold">
                  {item.count}
                </span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#144a55] space-y-3">
          <div className="flex items-center gap-2.5 text-xs text-[#b9d6dc]">
            <UserCheck className="w-4 h-4 text-[#5eead4] shrink-0" />
            <span className="truncate">{session.user?.email}</span>
          </div>
          <div className="flex flex-col gap-2">
            <Link
              to="/"
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#1d5f6c] px-3 py-2 text-xs font-semibold text-[#d4ecee] hover:bg-[#0e4450]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Public Site</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#c84b31] px-3 py-2 text-xs font-semibold text-white hover:bg-[#a83c25]"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-[var(--border-subtle)] bg-white px-4 sm:px-6 h-16">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden rounded-lg border border-[var(--border-subtle)] p-2 text-[var(--ink-primary)]"
              aria-label="Open admin menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-lg font-bold text-[var(--ink-primary)]">
              {navItems.find((n) => n.id === activeTab)?.label}
            </h1>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="inline-flex items-center rounded-lg border border-[var(--border-strong)] bg-white p-0.5">
              <button
                type="button"
                onClick={() => setViewMode('list')}
                aria-label="List view"
                className={`rounded-md p-1.5 ${
                  viewMode === 'list' ? 'bg-[var(--brand-primary)] text-white' : 'text-[var(--ink-secondary)]'
                }`}
              >
                <List className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                aria-label="Grid view"
                className={`rounded-md p-1.5 ${
                  viewMode === 'grid' ? 'bg-[var(--brand-primary)] text-white' : 'text-[var(--ink-secondary)]'
                }`}
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={fetchData}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-white px-3 py-2 text-xs font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-surface)]"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="lg:hidden inline-flex items-center gap-1.5 rounded-lg bg-[var(--brand-accent)] px-3 py-2 text-xs font-semibold text-white"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </header>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div className="fixed inset-0 bg-black/40" onClick={() => setMobileMenuOpen(false)} />
            <div className="relative w-72 max-w-[85vw] bg-[#09353e] text-white flex flex-col p-4 space-y-4">
              <div className="flex items-center justify-between border-b border-[#144a55] pb-3">
                <BrandLogo variant="dark" size="sm" />
                <button type="button" onClick={() => setMobileMenuOpen(false)} aria-label="Close menu">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="flex-1 space-y-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setActiveTab(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`w-full flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                        activeTab === item.id ? 'bg-[#127c8e] text-white' : 'text-[#b9d6dc]'
                      }`}
                    >
                      <span className="inline-flex items-center gap-2.5">
                        <Icon className="w-4 h-4" />
                        <span>{item.label}</span>
                      </span>
                      <span className="text-xs font-bold">{item.count}</span>
                    </button>
                  );
                })}
              </nav>
            </div>
          </div>
        )}

        {/* Body */}
        <main className="p-4 sm:p-6 space-y-6">
          {/* KPI Summary Row with Icons & Colors */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <KpiCard
              label="Total Patient Cases"
              value={stats.total}
              icon={Users}
              tone="teal"
              hint="All domestic & international"
            />
            <KpiCard
              label="Needs Callback (New)"
              value={stats.newCount}
              icon={Clock}
              tone="amber"
              hint="Awaiting coordinator call"
            />
            <KpiCard
              label="Live Doctor Bookings"
              value={stats.consultCount}
              icon={CalendarCheck}
              tone="indigo"
              hint="Scheduled teleconsults"
            />
            <KpiCard
              label="Confirmed Surgeries"
              value={stats.confirmedCount}
              icon={CheckCircle2}
              tone="emerald"
              hint="Approved & scheduled"
            />
          </div>

          {/* HOSPITALS CRUD TAB */}
          {activeTab === 'hospitals' ? (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-white p-4">
                <div>
                  <h2 className="text-sm font-bold text-[var(--ink-primary)]">
                    Partner Hospitals ({hospitals.length})
                  </h2>
                  <p className="text-xs text-[var(--ink-muted)]">
                    Create, update, or delete partner hospitals shown live on the public Home Page.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setHospitalForm(BLANK_HOSPITAL);
                    setShowHospitalModal(true);
                  }}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[var(--brand-primary)] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[var(--brand-primary-hover)] shadow-sm shrink-0"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Partner Hospital</span>
                </button>
              </div>

              {hospitals.length === 0 ? (
                <EmptyState
                  icon={Building2}
                  title="No partner hospitals yet"
                  description="Click Add Partner Hospital to publish a verified Indian hospital to the Home Page."
                />
              ) : (
                <div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 gap-4' : 'space-y-3'}>
                  {hospitals.map((h) => (
                    <div
                      key={h.id}
                      className="rounded-xl border border-[var(--border-subtle)] bg-white p-5 space-y-2 shadow-sm flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-[var(--brand-primary)]">{h.city}</span>
                          <span className="text-xs font-bold text-[var(--ink-secondary)]">
                            {h.accreditation?.join(' · ')}
                          </span>
                        </div>
                        <h3 className="text-base font-bold text-[var(--ink-primary)] mt-1">{h.name}</h3>
                        <p className="text-xs text-[var(--ink-secondary)] mt-1">{h.summary}</p>
                        <p className="text-xs font-semibold text-[var(--ink-muted)] pt-2">
                          Specialties: {h.specialties?.join(', ')}
                        </p>
                      </div>

                      <div className="pt-3 mt-3 border-t border-[var(--border-subtle)] flex items-center justify-between">
                        <span className="text-xs font-bold text-[var(--brand-primary)]">
                          {h.starting_package_usd ? `From $${Number(h.starting_package_usd).toLocaleString()}` : 'Custom Quote'}
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setHospitalForm({
                                id: h.id,
                                name: h.name,
                                city: h.city,
                                accreditation: h.accreditation || ['NABH'],
                                specialtiesText: (h.specialties || []).join(', '),
                                startingPackageUsd: h.starting_package_usd || '',
                                bedsCount: h.beds_count || '300',
                                summary: h.summary,
                              });
                              setShowHospitalModal(true);
                            }}
                            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-strong)] px-2.5 py-1.5 text-xs font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-surface)]"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteHospital(h)}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#fecaca] bg-[#fef2f2] px-2.5 py-1.5 text-xs font-semibold text-[var(--status-danger)] hover:bg-[#fee2e2]"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Delete</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : activeTab === 'doctors' ? (
            /* DOCTORS & BOOKINGS TAB */
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-white p-4">
                <div>
                  <h2 className="text-sm font-bold text-[var(--ink-primary)]">
                    Indian Specialist Doctors ({doctors.length})
                  </h2>
                  <p className="text-xs text-[var(--ink-muted)]">
                    Manage doctors &amp; IST consultation time slots shown on the Home Page.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setDoctorForm(BLANK_DOCTOR);
                    setShowDoctorModal(true);
                  }}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[var(--brand-primary)] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[var(--brand-primary-hover)] shadow-sm shrink-0"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Doctor</span>
                </button>
              </div>

              <div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 gap-4' : 'space-y-3'}>
                {doctors.map((d) => (
                  <div
                    key={d.id}
                    className="rounded-xl border border-[var(--border-subtle)] bg-white p-5 space-y-2 shadow-sm flex flex-col justify-between"
                  >
                    <div className="flex items-start gap-3">
                      {d.profile_image_url ? (
                        <img
                          src={d.profile_image_url}
                          alt={d.full_name}
                          className="h-14 w-14 rounded-xl object-cover border border-[var(--border-subtle)] shrink-0"
                        />
                      ) : (
                        <div className="h-14 w-14 rounded-xl bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] text-[var(--brand-primary)] font-bold flex items-center justify-center shrink-0 text-sm">
                          DR
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-[var(--brand-primary)] truncate">{d.specialty}</span>
                          <span className="text-xs font-bold text-[var(--ink-secondary)] shrink-0">${d.consultation_fee_usd} USD</span>
                        </div>
                        <h3 className="text-base font-bold text-[var(--ink-primary)] mt-1">{d.full_name}</h3>
                        <p className="text-xs text-[var(--ink-muted)]">{d.hospital_name} · {d.city} · {d.experience_years} yrs exp</p>
                      </div>
                    </div>
                    <p className="text-xs text-[var(--ink-secondary)] mt-1.5">{d.bio}</p>
                    <p className="text-xs font-medium text-[var(--brand-primary)] mt-2">
                      Slots: {(d.available_slots || []).join(' · ')}
                    </p>
                    <div className="pt-3 mt-3 border-t border-[var(--border-subtle)] flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setDoctorForm({
                            id: d.id,
                            full_name: d.full_name,
                            specialty: d.specialty,
                            hospital_name: d.hospital_name,
                            city: d.city,
                            experience_years: String(d.experience_years),
                            consultation_fee_usd: String(d.consultation_fee_usd),
                            slotsText: (d.available_slots || []).join(', '),
                            languagesText: (d.languages || []).join(', '),
                            bio: d.bio,
                            profile_image_url: d.profile_image_url || '',
                          });
                          setShowDoctorModal(true);
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-strong)] px-2.5 py-1.5 text-xs font-semibold text-[var(--ink-primary)]"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteDoctor(d)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#fecaca] bg-[#fef2f2] px-2.5 py-1.5 text-xs font-semibold text-[var(--status-danger)]"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Real-Time Consultation Bookings Table */}
              <div className="rounded-xl border border-[var(--border-subtle)] bg-white p-5 space-y-4 shadow-sm">
                <h3 className="text-sm font-bold text-[var(--ink-primary)]">
                  Real-Time Consultation Bookings ({consultations.length})
                </h3>
                {consultations.length === 0 ? (
                  <EmptyState
                    icon={CalendarCheck}
                    title="No consultation bookings yet"
                    description="When patients book a real-time doctor slot on the Home Page, it appears here."
                  />
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-[var(--bg-surface)] border-b border-[var(--border-subtle)] text-[var(--ink-secondary)]">
                          <th className="py-3 px-3">Date &amp; Slot</th>
                          <th className="py-3 px-3">Patient</th>
                          <th className="py-3 px-3">Doctor</th>
                          <th className="py-3 px-3">Status</th>
                          <th className="py-3 px-3 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--border-subtle)]">
                        {consultations.map((c) => (
                          <tr key={c.id}>
                            <td className="py-3 px-3 font-semibold text-[var(--brand-primary)]">
                              {c.booking_date} · {c.booking_slot}
                            </td>
                            <td className="py-3 px-3">
                              <p className="font-semibold text-[var(--ink-primary)]">{c.patient_name}</p>
                              <p className="text-[var(--ink-muted)]">{c.patient_mobile} · {c.patient_email}</p>
                            </td>
                            <td className="py-3 px-3">
                              <p className="font-semibold">{c.doctors?.full_name || 'Doctor'}</p>
                              <p className="text-[var(--ink-muted)]">{c.doctors?.hospital_name}</p>
                            </td>
                            <td className="py-3 px-3">
                              <select
                                value={c.status}
                                onChange={(e) => handleConsultStatus(c.id, e.target.value)}
                                className="rounded-lg border border-[var(--border-strong)] px-2.5 py-1.5 text-xs font-semibold"
                              >
                                {CONSULT_STATUS_OPTIONS.map((opt) => (
                                  <option key={opt} value={opt}>{opt}</option>
                                ))}
                              </select>
                            </td>
                            <td className="py-3 px-3 text-right">
                              <button
                                type="button"
                                onClick={() => handleDeleteConsult(c.id)}
                                className="rounded-lg border border-[#fecaca] bg-[#fef2f2] p-1.5 text-[var(--status-danger)]"
                                aria-label="Delete booking"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* PATIENT CASES TAB (ALL / CALLBACK / VISA) */
            <>
              <div className="flex flex-col md:flex-row gap-3 rounded-xl border border-[var(--border-subtle)] bg-white p-4">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-[var(--ink-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search Reference ID, patient name, country, specialty..."
                    className="w-full rounded-lg border border-[var(--border-strong)] bg-white pl-10 pr-3.5 py-2 text-sm"
                  />
                </div>
                <select
                  value={patientTypeFilter}
                  onChange={(e) => setPatientTypeFilter(e.target.value)}
                  className="md:w-44 rounded-lg border border-[var(--border-strong)] bg-white px-3 py-2 text-sm font-medium"
                >
                  <option value="All">All Patients</option>
                  <option value="International">International</option>
                  <option value="Domestic">Domestic</option>
                </select>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="md:w-48 rounded-lg border border-[var(--border-strong)] bg-white px-3 py-2 text-sm font-medium"
                >
                  <option value="All">All Statuses</option>
                  {STATUS_OPTIONS.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              {loadingList ? (
                <ClinicalLoader label="Loading patient inquiries from Supabase..." />
              ) : filteredInquiries.length === 0 ? (
                <EmptyState
                  icon={Inbox}
                  title="No patient cases found"
                  description="New 5-step intake submissions will appear here immediately."
                  actionLabel="Reset Filters"
                  onAction={() => {
                    setSearchQuery('');
                    setStatusFilter('All');
                    setPatientTypeFilter('All');
                  }}
                />
              ) : viewMode === 'grid' ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredInquiries.map((item) => (
                    <article
                      key={item.id}
                      className="rounded-xl border border-[var(--border-subtle)] bg-white p-5 space-y-3 shadow-sm"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[var(--brand-primary)] bg-[var(--bg-surface-alt)] px-2.5 py-1 rounded-md">
                          {item.reference_id}
                        </span>
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                            STATUS_BADGE[item.status] || ''
                          }`}
                        >
                          {item.status}
                        </span>
                      </div>
                      <div>
                        <h3 className="text-base font-bold text-[var(--ink-primary)]">{item.full_name}</h3>
                        <p className="text-xs text-[var(--ink-muted)]">
                          {item.patient_type} · {item.nationality} · {item.phone_country_code} {item.mobile_number}
                        </p>
                      </div>
                      <p className="text-xs text-[var(--ink-secondary)]">
                        <strong>{item.medical_specialty}</strong> — {item.condition_procedure}
                      </p>
                      <div className="pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => openCaseDetails(item)}
                          className="rounded-lg bg-[var(--brand-primary)] px-3 py-1.5 text-xs font-semibold text-white"
                        >
                          View &amp; Manage
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteInquiry(item)}
                          className="rounded-lg border border-[#fecaca] bg-[#fef2f2] p-1.5 text-[var(--status-danger)]"
                          aria-label="Delete case"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-[var(--border-subtle)] bg-white shadow-sm">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-[var(--bg-surface)] border-b border-[var(--border-subtle)] text-xs font-semibold text-[var(--ink-secondary)]">
                        <th className="py-3.5 px-4">Reference ID</th>
                        <th className="py-3.5 px-4">Patient</th>
                        <th className="py-3.5 px-4">Specialty / Procedure</th>
                        <th className="py-3.5 px-4">Status</th>
                        <th className="py-3.5 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-subtle)] text-sm">
                      {filteredInquiries.map((item) => (
                        <tr key={item.id} className="hover:bg-[var(--bg-surface)] btn-transition">
                          <td className="py-3.5 px-4 font-bold text-xs text-[var(--brand-primary)] whitespace-nowrap">
                            {item.reference_id}
                          </td>
                          <td className="py-3.5 px-4">
                            <p className="font-semibold text-[var(--ink-primary)]">{item.full_name}</p>
                            <p className="text-xs text-[var(--ink-muted)]">
                              {item.patient_type} · {item.nationality} · {item.phone_country_code} {item.mobile_number}
                            </p>
                          </td>
                          <td className="py-3.5 px-4">
                            <p className="font-medium text-[var(--ink-primary)]">{item.medical_specialty}</p>
                            <p className="text-xs text-[var(--ink-muted)] truncate max-w-[220px]">
                              {item.condition_procedure}
                            </p>
                          </td>
                          <td className="py-3.5 px-4">
                            <span
                              className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                                STATUS_BADGE[item.status] || ''
                              }`}
                            >
                              {item.status}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => openCaseDetails(item)}
                                className="rounded-lg border border-[var(--brand-primary)] px-3 py-1.5 text-xs font-semibold text-[var(--brand-primary)] hover:bg-[var(--brand-primary)] hover:text-white btn-transition"
                              >
                                View
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteInquiry(item)}
                                className="rounded-lg border border-[#fecaca] bg-[#fef2f2] p-1.5 text-[var(--status-danger)]"
                                aria-label="Delete case"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}
        </main>
      </div>

      {/* ADD / EDIT HOSPITAL MODAL */}
      {showHospitalModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/45" onClick={() => setShowHospitalModal(false)} />
          <div className="relative z-10 w-full max-w-lg rounded-2xl border border-[var(--border-subtle)] bg-white p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
              <h2 className="text-lg font-bold text-[var(--ink-primary)]">
                {hospitalForm.id ? 'Edit Partner Hospital' : 'Add Partner Hospital'}
              </h2>
              <button
                type="button"
                onClick={() => setShowHospitalModal(false)}
                aria-label="Close modal"
                className="rounded-lg border border-[var(--border-subtle)] p-1.5 text-[var(--ink-secondary)]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveHospital} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-[var(--ink-secondary)] mb-1">
                  Hospital Name *
                </label>
                <input
                  type="text"
                  value={hospitalForm.name}
                  onChange={(e) => setHospitalForm((p) => ({ ...p, name: e.target.value }))}
                  placeholder="e.g. Max Super Speciality Hospital"
                  className="w-full rounded-lg border border-[var(--border-strong)] px-3 py-2 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[var(--ink-secondary)] mb-1">
                    City *
                  </label>
                  <input
                    type="text"
                    value={hospitalForm.city}
                    onChange={(e) => setHospitalForm((p) => ({ ...p, city: e.target.value }))}
                    placeholder="e.g. New Delhi"
                    className="w-full rounded-lg border border-[var(--border-strong)] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--ink-secondary)] mb-1">
                    Starting Package (USD)
                  </label>
                  <input
                    type="number"
                    value={hospitalForm.startingPackageUsd}
                    onChange={(e) => setHospitalForm((p) => ({ ...p, startingPackageUsd: e.target.value }))}
                    placeholder="4200"
                    className="w-full rounded-lg border border-[var(--border-strong)] px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[var(--ink-secondary)] mb-1">
                  Specialties (comma-separated) *
                </label>
                <input
                  type="text"
                  value={hospitalForm.specialtiesText}
                  onChange={(e) => setHospitalForm((p) => ({ ...p, specialtiesText: e.target.value }))}
                  placeholder="Cardiology, Oncology, Orthopedics"
                  className="w-full rounded-lg border border-[var(--border-strong)] px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[var(--ink-secondary)] mb-1">
                  Accreditations
                </label>
                <div className="flex flex-wrap gap-3">
                  {['JCI', 'NABH', 'ISO'].map((acc) => (
                    <label key={acc} className="inline-flex items-center gap-1.5 text-xs font-semibold">
                      <input
                        type="checkbox"
                        checked={hospitalForm.accreditation.includes(acc)}
                        onChange={() =>
                          setHospitalForm((p) => ({
                            ...p,
                            accreditation: p.accreditation.includes(acc)
                              ? p.accreditation.filter((a) => a !== acc)
                              : [...p.accreditation, acc],
                          }))
                        }
                      />
                      <span>{acc}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[var(--ink-secondary)] mb-1">
                  Hospital Summary *
                </label>
                <textarea
                  rows={3}
                  value={hospitalForm.summary}
                  onChange={(e) => setHospitalForm((p) => ({ ...p, summary: e.target.value }))}
                  placeholder="Brief overview of facilities, international desk, and surgical excellence..."
                  className="w-full rounded-lg border border-[var(--border-strong)] px-3 py-2 text-sm"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowHospitalModal(false)}
                  className="rounded-lg border border-[var(--border-strong)] px-4 py-2 text-xs font-semibold text-[var(--ink-primary)]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingHospital}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--brand-primary)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--brand-primary-hover)] disabled:opacity-60"
                >
                  {savingHospital ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
                  <span>{hospitalForm.id ? 'Update Hospital' : 'Save & Publish'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADD / EDIT DOCTOR MODAL */}
      {showDoctorModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/45" onClick={() => setShowDoctorModal(false)} />
          <div className="relative z-10 w-full max-w-lg rounded-2xl border border-[var(--border-subtle)] bg-white p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
              <h2 className="text-lg font-bold text-[var(--ink-primary)]">
                {doctorForm.id ? 'Edit Doctor' : 'Add Indian Specialist Doctor'}
              </h2>
              <button
                type="button"
                onClick={() => setShowDoctorModal(false)}
                aria-label="Close modal"
                className="rounded-lg border border-[var(--border-subtle)] p-1.5 text-[var(--ink-secondary)]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveDoctor} className="space-y-3.5">
              {/* Profile Picture Upload */}
              <div className="flex items-center gap-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
                {doctorForm.profile_image_url ? (
                  <img
                    src={doctorForm.profile_image_url}
                    alt="Doctor preview"
                    className="h-16 w-16 rounded-xl object-cover border border-[var(--border-strong)] shrink-0"
                  />
                ) : (
                  <div className="h-16 w-16 rounded-xl bg-white border border-dashed border-[var(--border-strong)] flex items-center justify-center text-xs font-semibold text-[var(--ink-muted)] shrink-0">
                    Photo
                  </div>
                )}
                <div className="flex-1 min-w-0 space-y-1.5">
                  <p className="text-xs font-bold text-[var(--ink-primary)]">Doctor Profile Picture</p>
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-white px-3 py-1.5 text-xs font-semibold text-[var(--brand-primary)] hover:bg-[var(--bg-surface-alt)] cursor-pointer">
                      {uploadingDoctorPhoto ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>Uploading...</span>
                        </>
                      ) : (
                        <>
                          <UploadCloud className="w-3.5 h-3.5" />
                          <span>Upload Photo</span>
                        </>
                      )}
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="sr-only"
                        disabled={uploadingDoctorPhoto}
                        onChange={(e) => {
                          if (e.target.files?.[0]) {
                            handleDoctorPhotoUpload(e.target.files[0]);
                            e.target.value = '';
                          }
                        }}
                      />
                    </label>
                    {doctorForm.profile_image_url && (
                      <button
                        type="button"
                        onClick={() => setDoctorForm((p) => ({ ...p, profile_image_url: '' }))}
                        className="text-xs font-semibold text-[var(--status-danger)] hover:underline"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                  <p className="text-[0.7rem] text-[var(--ink-muted)]">JPG, PNG, or WEBP (max 5 MB)</p>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[var(--ink-secondary)] mb-1">
                  Doctor Full Name &amp; Credentials *
                </label>
                <input
                  type="text"
                  value={doctorForm.full_name}
                  onChange={(e) => setDoctorForm((p) => ({ ...p, full_name: e.target.value }))}
                  placeholder="e.g. Dr. Sanjay Deshmukh, MCh"
                  className="w-full rounded-lg border border-[var(--border-strong)] px-3 py-2 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[var(--ink-secondary)] mb-1">
                    Specialty *
                  </label>
                  <select
                    value={doctorForm.specialty}
                    onChange={(e) => setDoctorForm((p) => ({ ...p, specialty: e.target.value }))}
                    className="w-full rounded-lg border border-[var(--border-strong)] px-3 py-2 text-sm"
                  >
                    {MEDICAL_SPECIALTIES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--ink-secondary)] mb-1">
                    Hospital Name *
                  </label>
                  <input
                    type="text"
                    value={doctorForm.hospital_name}
                    onChange={(e) => setDoctorForm((p) => ({ ...p, hospital_name: e.target.value }))}
                    placeholder="BLK-Max Super Speciality Hospital"
                    className="w-full rounded-lg border border-[var(--border-strong)] px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[var(--ink-secondary)] mb-1">
                    City *
                  </label>
                  <input
                    type="text"
                    value={doctorForm.city}
                    onChange={(e) => setDoctorForm((p) => ({ ...p, city: e.target.value }))}
                    placeholder="New Delhi"
                    className="w-full rounded-lg border border-[var(--border-strong)] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--ink-secondary)] mb-1">
                    Experience (Yrs)
                  </label>
                  <input
                    type="number"
                    value={doctorForm.experience_years}
                    onChange={(e) => setDoctorForm((p) => ({ ...p, experience_years: e.target.value }))}
                    className="w-full rounded-lg border border-[var(--border-strong)] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--ink-secondary)] mb-1">
                    Fee (USD)
                  </label>
                  <input
                    type="number"
                    value={doctorForm.consultation_fee_usd}
                    onChange={(e) => setDoctorForm((p) => ({ ...p, consultation_fee_usd: e.target.value }))}
                    className="w-full rounded-lg border border-[var(--border-strong)] px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[var(--ink-secondary)] mb-1">
                  Booking Time Slots (comma-separated IST) *
                </label>
                <input
                  type="text"
                  value={doctorForm.slotsText}
                  onChange={(e) => setDoctorForm((p) => ({ ...p, slotsText: e.target.value }))}
                  placeholder="10:00 AM IST, 12:30 PM IST, 03:00 PM IST"
                  className="w-full rounded-lg border border-[var(--border-strong)] px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[var(--ink-secondary)] mb-1">
                  Clinical Bio *
                </label>
                <textarea
                  rows={2}
                  value={doctorForm.bio}
                  onChange={(e) => setDoctorForm((p) => ({ ...p, bio: e.target.value }))}
                  placeholder="Key procedures, fellowships, and clinical expertise..."
                  className="w-full rounded-lg border border-[var(--border-strong)] px-3 py-2 text-sm"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowDoctorModal(false)}
                  className="rounded-lg border border-[var(--border-strong)] px-4 py-2 text-xs font-semibold text-[var(--ink-primary)]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingDoctor}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--brand-primary)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--brand-primary-hover)] disabled:opacity-60"
                >
                  {savingDoctor ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
                  <span>{doctorForm.id ? 'Update Doctor' : 'Save Doctor'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* SLIDE-OVER CASE DETAIL DRAWER */}
      {selectedCase && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="fixed inset-0 bg-black/40" onClick={() => setSelectedCase(null)} />
          <div className="relative z-10 w-full max-w-xl bg-white h-full overflow-y-auto shadow-2xl flex flex-col">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[var(--border-subtle)] bg-white px-6 py-4">
              <div>
                <p className="text-xs font-bold text-[var(--brand-primary)]">{selectedCase.reference_id}</p>
                <h2 className="text-lg font-bold text-[var(--ink-primary)]">{selectedCase.full_name}</h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCase(null)}
                aria-label="Close case details"
                className="rounded-lg border border-[var(--border-subtle)] p-2 text-[var(--ink-secondary)] hover:bg-[var(--bg-surface)]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6 flex-1">
              <div className="flex flex-wrap gap-2.5">
                <a
                  href={`tel:${selectedCase.phone_country_code}${selectedCase.mobile_number}`}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--brand-primary)] px-3.5 py-2 text-xs font-semibold text-white"
                >
                  <PhoneCall className="w-3.5 h-3.5" />
                  <span>Call Patient</span>
                </a>
                <a
                  href={`https://wa.me/${(selectedCase.whatsapp_number || `${selectedCase.phone_country_code}${selectedCase.mobile_number}`).replace(/[^0-9]/g, '')}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#157347] px-3.5 py-2 text-xs font-semibold text-white"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>WhatsApp</span>
                </a>
                <a
                  href={`mailto:${selectedCase.email}`}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-white px-3.5 py-2 text-xs font-semibold text-[var(--ink-primary)]"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>Email</span>
                </a>
              </div>

              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-3">
                <label className="block text-xs font-bold text-[var(--ink-primary)]">
                  Update Case Pipeline Status
                </label>
                <select
                  value={selectedCase.status}
                  disabled={updatingId === selectedCase.id}
                  onChange={(e) => handleStatusChange(selectedCase.id, e.target.value)}
                  className="w-full rounded-lg border border-[var(--border-strong)] bg-white px-3 py-2 text-sm font-semibold"
                >
                  {STATUS_OPTIONS.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
                <input
                  type="text"
                  value={statusNote}
                  onChange={(e) => setStatusNote(e.target.value)}
                  placeholder="Optional coordinator note before changing status..."
                  className="w-full rounded-lg border border-[var(--border-strong)] bg-white px-3 py-2 text-xs"
                />
              </div>

              <div className="space-y-4 text-xs">
                <DetailSection title="Personal & Emergency Contact">
                  <DetailRow label="Age / Gender" value={`${selectedCase.calculated_age} yrs · ${selectedCase.gender}`} />
                  <DetailRow label="Nationality" value={selectedCase.nationality} />
                  <DetailRow label="Residence" value={`${selectedCase.residence_city}, ${selectedCase.residence_country}`} />
                  <DetailRow label="Language" value={selectedCase.preferred_language} />
                  <DetailRow
                    label="Emergency"
                    value={`${selectedCase.emergency_contact_name} (${selectedCase.emergency_contact_relation}) · ${selectedCase.emergency_contact_phone}`}
                  />
                </DetailSection>

                <DetailSection title="Medical & Treatment">
                  <DetailRow label="Specialty" value={selectedCase.medical_specialty} />
                  <DetailRow label="Procedure" value={selectedCase.condition_procedure} />
                  <DetailRow label="Symptoms" value={selectedCase.symptoms_history} />
                  <DetailRow label="Allergies" value={selectedCase.known_allergies} />
                  <DetailRow label="Hospital Pref." value={selectedCase.preferred_hospital} />
                  <DetailRow label="Budget / Pay" value={selectedCase.estimated_budget || 'Not specified'} />
                </DetailSection>

                <DetailSection title="Travel, Visa & Concierge">
                  <DetailRow label="Patient Type" value={selectedCase.patient_type} />
                  {selectedCase.patient_type === 'International' && (
                    <>
                      <DetailRow label="Passport #" value={selectedCase.passport_number || 'Not provided'} />
                      <DetailRow
                        label="Passport Expiry"
                        value={
                          selectedCase.passport_expiry
                            ? `${selectedCase.passport_expiry}${selectedCase.passport_expiry_warning ? ' (Under 6 months!)' : ''}`
                            : 'Not provided'
                        }
                      />
                      <DetailRow label="Visa Letter" value={selectedCase.visa_letter_needed ? 'Yes — Requested' : 'No'} />
                    </>
                  )}
                  <DetailRow label="Attendants" value={`${selectedCase.attendants_count || 0}`} />
                  <DetailRow
                    label="Concierge"
                    value={selectedCase.concierge_services?.join(', ') || 'None requested'}
                  />
                </DetailSection>

                <div className="rounded-xl border border-[var(--border-subtle)] p-4 space-y-2.5">
                  <h3 className="text-xs font-bold text-[var(--ink-primary)] flex items-center gap-1.5">
                    <FileText className="w-4 h-4 text-[var(--brand-primary)]" />
                    <span>Uploaded Medical Documents &amp; Passports</span>
                  </h3>
                  {loadingDetails ? (
                    <p className="text-xs text-[var(--ink-muted)]">Loading private documents...</p>
                  ) : caseDocs.length === 0 ? (
                    <p className="text-xs text-[var(--ink-muted)] flex items-center gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      No files attached yet.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {caseDocs.map((doc) => (
                        <div
                          key={doc.id}
                          className="flex items-center justify-between gap-2 rounded-lg bg-[var(--bg-surface)] px-3 py-2"
                        >
                          <div className="min-w-0">
                            <p className="font-semibold text-[var(--ink-primary)] truncate">{doc.file_name}</p>
                            <p className="text-[0.7rem] text-[var(--ink-muted)]">
                              {doc.document_type.replace(/_/g, ' ')}
                            </p>
                          </div>
                          {(doc.signedUrl || doc.cloud_link) && (
                            <a
                              href={doc.signedUrl || doc.cloud_link}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--brand-primary)] hover:underline shrink-0"
                            >
                              <span>Open</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {caseHistory.length > 0 && (
                  <div className="rounded-xl border border-[var(--border-subtle)] p-4 space-y-2">
                    <h3 className="text-xs font-bold text-[var(--ink-primary)]">Status Audit History</h3>
                    {caseHistory.map((h) => (
                      <div key={h.id} className="text-xs border-l-2 border-[var(--brand-primary)] pl-3 py-1">
                        <p className="font-semibold text-[var(--ink-primary)]">{h.status}</p>
                        {h.note && <p className="text-[var(--ink-secondary)]">{h.note}</p>}
                        <p className="text-[0.7rem] text-[var(--ink-muted)]">
                          {new Date(h.changed_at).toLocaleString()}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const KPI_TONES = {
  teal: {
    border: 'border-[#b0cbd0]',
    iconBg: 'bg-[#e9f3f5] text-[#0b5563]',
    value: 'text-[#0b5563]',
  },
  amber: {
    border: 'border-[#f5d08a]',
    iconBg: 'bg-[#fef5e7] text-[#b45309]',
    value: 'text-[#b45309]',
  },
  indigo: {
    border: 'border-[#c7d2fe]',
    iconBg: 'bg-[#eef2ff] text-[#3730a3]',
    value: 'text-[#3730a3]',
  },
  emerald: {
    border: 'border-[#a7e0bf]',
    iconBg: 'bg-[#eaf6ef] text-[#157347]',
    value: 'text-[#157347]',
  },
};

function KpiCard({ label, value, icon: Icon, tone = 'teal', hint }) {
  const styles = KPI_TONES[tone] || KPI_TONES.teal;

  return (
    <div className={`rounded-2xl border ${styles.border} bg-white p-4 shadow-sm flex items-start justify-between gap-3`}>
      <div>
        <p className="text-xs font-semibold text-[var(--ink-secondary)]">{label}</p>
        <p className={`text-2xl font-bold mt-1 ${styles.value}`}>{value}</p>
        {hint && <p className="text-[0.7rem] text-[var(--ink-muted)] mt-1">{hint}</p>}
      </div>
      <div className={`flex h-10 w-10 items-center justify-center rounded-xl shrink-0 ${styles.iconBg}`}>
        <Icon className="w-5 h-5" />
      </div>
    </div>
  );
}

function DetailSection({ title, children }) {
  return (
    <div className="rounded-xl border border-[var(--border-subtle)] p-4 space-y-2">
      <h3 className="text-xs font-bold text-[var(--ink-primary)] pb-1 border-b border-[var(--border-subtle)]">
        {title}
      </h3>
      {children}
    </div>
  );
}

function DetailRow({ label, value }) {
  return (
    <div className="grid grid-cols-3 gap-2">
      <span className="font-semibold text-[var(--ink-muted)]">{label}</span>
      <span className="col-span-2 text-[var(--ink-primary)] break-words">{value}</span>
    </div>
  );
}
