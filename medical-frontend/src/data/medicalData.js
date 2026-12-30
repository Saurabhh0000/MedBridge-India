export const INDIA_MEDICAL_HUBS = [
  'New Delhi & Gurugram (NCR)',
  'Chennai',
  'Mumbai',
  'Hyderabad',
  'Bengaluru',
];

export const PARTNER_HOSPITALS = [
  {
    id: 'blk-max-delhi',
    name: 'BLK-Max Super Speciality Hospital',
    city: 'New Delhi',
    accreditation: ['JCI', 'NABH'],
    specialties: ['Oncology', 'Organ Transplant', 'Bariatric Surgery', 'Neurology'],
    startingUsd: '$3,900',
    beds: '650+ beds',
    turnaround: '24h treatment plan',
    summary:
      'Central New Delhi tertiary hospital renowned for bone marrow transplants, CyberKnife oncology, and dedicated international patient floors.',
  },
  {
    id: 'artemis-gurugram',
    name: 'Artemis Hospital',
    city: 'Gurugram (Delhi NCR)',
    accreditation: ['JCI', 'NABH'],
    specialties: ['Cardiology', 'Orthopedics', 'Neurology', 'IVF & Fertility'],
    startingUsd: '$3,700',
    beds: '750+ beds',
    turnaround: '24h treatment plan',
    summary:
      'First JCI-accredited hospital in Gurugram, featuring minimally invasive cardiac & spine surgery and multilingual international coordinators.',
  },
  {
    id: 'kims-hyderabad',
    name: 'KIMS Hospitals, Secunderabad',
    city: 'Hyderabad',
    accreditation: ['NABH'],
    specialties: ['Organ Transplant', 'Cardiology', 'Orthopedics', 'Urology'],
    startingUsd: '$3,200',
    beds: '1,000+ beds',
    turnaround: '24h treatment plan',
    summary:
      'Major South Indian quaternary-care hub offering cost-effective heart & lung transplants, joint replacements, and robotic urology.',
  },
];

export const VERIFIED_DOCTORS = [
  {
    id: 'doc-rajeshwari',
    full_name: 'Dr. Rajeshwari Nair, MCh',
    specialty: 'Cardiology & Cardiac Surgery',
    hospital_name: 'Artemis Hospital',
    city: 'Gurugram (Delhi NCR)',
    experience_years: 18,
    consultation_fee_usd: 30,
    available_slots: ['10:00 AM IST', '12:30 PM IST', '03:00 PM IST', '05:30 PM IST'],
    languages: ['English', 'Hindi', 'Malayalam'],
    bio: 'Senior Cardiothoracic & Vascular Surgeon specializing in off-pump CABG, valve repair, and minimally invasive cardiac surgery.',
  },
  {
    id: 'doc-arvind',
    full_name: 'Dr. Arvind Kulkarni, MS, MCh',
    specialty: 'Orthopedics & Joint Replacement',
    hospital_name: 'BLK-Max Super Speciality Hospital',
    city: 'New Delhi',
    experience_years: 16,
    consultation_fee_usd: 25,
    available_slots: ['09:30 AM IST', '11:30 AM IST', '04:00 PM IST', '06:00 PM IST'],
    languages: ['English', 'Hindi', 'Marathi'],
    bio: 'Robotic knee and hip replacement specialist with 4,500+ joint arthroplasties and international rehabilitation protocols.',
  },
  {
    id: 'doc-vikramaditya',
    full_name: 'Dr. Vikramaditya Rao, DM',
    specialty: 'Oncology & Cancer Care',
    hospital_name: 'KIMS Hospitals, Secunderabad',
    city: 'Hyderabad',
    experience_years: 15,
    consultation_fee_usd: 30,
    available_slots: ['10:30 AM IST', '01:00 PM IST', '03:30 PM IST', '06:30 PM IST'],
    languages: ['English', 'Hindi', 'Telugu'],
    bio: 'Medical & Hemato-Oncologist focused on precision oncology, bone marrow transplantation, and immunotherapy.',
  },
];

export const CORE_SPECIALTIES = [
  {
    name: 'Cardiology & Cardiac Surgery',
    procedures: 'CABG Bypass, Valve Replacement, Angioplasty, Pediatric Heart Care',
    hubs: 'Delhi NCR · Chennai · Mumbai',
  },
  {
    name: 'Oncology & Cancer Care',
    procedures: 'Surgical Oncology, Proton & CyberKnife Radiation, Bone Marrow Transplant',
    hubs: 'New Delhi · Chennai · Mumbai',
  },
  {
    name: 'Orthopedics & Joint Replacement',
    procedures: 'Robotic Total Knee & Hip Replacement, Arthroscopy, Spine Fusion',
    hubs: 'Gurugram · Mumbai · Hyderabad',
  },
  {
    name: 'Organ Transplant (Liver / Kidney)',
    procedures: 'Living Donor Liver Transplant, Kidney Transplant, Hepatobiliary Surgery',
    hubs: 'Delhi NCR · Chennai · Hyderabad',
  },
  {
    name: 'Neurology & Spine Surgery',
    procedures: 'Brain Tumor Surgery, Deep Brain Stimulation (DBS), Microdiscectomy',
    hubs: 'Gurugram · New Delhi · Bengaluru',
  },
  {
    name: 'IVF & Fertility',
    procedures: 'IVF with ICSI, Egg Freezing, Donor Programs, Laparoscopic Fertility',
    hubs: 'Delhi NCR · Mumbai · Chennai',
  },
  {
    name: 'Bariatric & Metabolic Surgery',
    procedures: 'Laparoscopic Gastric Sleeve, Gastric Bypass, Diabetes Remission',
    hubs: 'New Delhi · Mumbai · Pune',
  },
  {
    name: 'Cosmetic & Reconstructive',
    procedures: 'Reconstructive Microsurgery, Rhinoplasty, Body Contouring',
    hubs: 'Mumbai · New Delhi · Gurugram',
  },
];

export const PATIENT_JOURNEY_STEPS = [
  {
    step: '01',
    title: 'Free Report Evaluation & Quote',
    description:
      'Upload your medical reports in our 5-step intake form. Senior specialists at JCI/NABH Indian hospitals review your case within 24 hours.',
  },
  {
    step: '02',
    title: 'Pre-Travel Video Teleconsultation',
    description:
      'Speak directly with your shortlisted Indian surgeon via video call to confirm the treatment plan, hospital stay, and exact package cost before flying.',
  },
  {
    step: '03',
    title: 'Medical Visa Letter & Airport Pickup',
    description:
      'Receive an official hospital visa invitation letter for you and your attendants, followed by 24/7 airport meet-and-greet upon arrival in India.',
  },
  {
    step: '04',
    title: 'Surgery, Hotel, Fooding & Follow-Up',
    description:
      'We coordinate hospital admission, recovery hotels, hygienic custom meals, local cabs, and post-discharge tele-follow-ups once you return home.',
  },
];

export const MEDICAL_SPECIALTIES = [
  'Cardiology & Cardiac Surgery',
  'Oncology & Cancer Care',
  'Orthopedics & Joint Replacement',
  'Neurology & Spine Surgery',
  'Organ Transplant (Liver / Kidney)',
  'IVF & Fertility',
  'Bariatric & Metabolic Surgery',
  'Cosmetic & Reconstructive',
  'Dental & Maxillofacial',
  'Ophthalmology',
  'Urology & Nephrology',
  'Other / Multi-Specialty',
];

export const PROCEDURE_COST_COMPARISON = [
  {
    procedure: 'Coronary Artery Bypass (CABG)',
    specialty: 'Cardiology',
    indiaCost: '$4,500 – $6,500',
    usCost: '$75,000 – $120,000',
    stayDays: '7–10 days hospital · 10 days recovery',
  },
  {
    procedure: 'Total Knee Replacement (Unilateral)',
    specialty: 'Orthopedics',
    indiaCost: '$3,800 – $5,200',
    usCost: '$35,000 – $55,000',
    stayDays: '5–7 days hospital · 10 days rehab',
  },
  {
    procedure: 'Total Hip Replacement',
    specialty: 'Orthopedics',
    indiaCost: '$4,500 – $6,200',
    usCost: '$40,000 – $60,000',
    stayDays: '5–7 days hospital · 10 days rehab',
  },
  {
    procedure: 'Robotic Prostatectomy',
    specialty: 'Oncology / Urology',
    indiaCost: '$5,500 – $7,800',
    usCost: '$45,000 – $65,000',
    stayDays: '4–6 days hospital · 7 days recovery',
  },
  {
    procedure: 'Living Donor Liver Transplant',
    specialty: 'Organ Transplant',
    indiaCost: '$26,000 – $34,000',
    usCost: '$350,000+',
    stayDays: '21–28 days hospital · 21 days recovery',
  },
  {
    procedure: 'Kidney Transplant (Living Donor)',
    specialty: 'Organ Transplant',
    indiaCost: '$12,500 – $16,500',
    usCost: '$250,000+',
    stayDays: '10–14 days hospital · 14 days recovery',
  },
  {
    procedure: 'Laparoscopic Gastric Sleeve',
    specialty: 'Bariatric Surgery',
    indiaCost: '$4,200 – $5,800',
    usCost: '$18,000 – $26,000',
    stayDays: '3–4 days hospital · 7 days recovery',
  },
  {
    procedure: 'IVF Cycle with ICSI',
    specialty: 'IVF & Fertility',
    indiaCost: '$2,400 – $3,600',
    usCost: '$15,000 – $22,000',
    stayDays: 'Outpatient · 14–18 days in India',
  },
];

export const CONCIERGE_PILLARS = [
  {
    id: 'hotel_stay',
    title: 'Vetted Hotels & Guest Houses',
    tag: 'Stay & Recovery',
    description:
      'Sanitized, recovery-friendly serviced apartments and partner hotels within 5–15 minutes of your Indian hospital, matched to your budget.',
    highlights: ['Wheelchair-accessible rooms', 'Attendant-friendly suites', 'Zero hidden brokerage'],
  },
  {
    id: 'fooding_meals',
    title: 'Custom Diet & Hygienic Fooding',
    tag: 'Nutrition',
    description:
      'Doctor-approved post-op meal plans—Halal, vegetarian, low-sodium, diabetic, or home-style international cuisine delivered fresh.',
    highlights: ['Dietitian-reviewed menus', 'Daily tiffin to room/ward', 'Hygienic kitchen partners'],
  },
  {
    id: 'local_cabs',
    title: 'Airport Pickup & Private Cabs',
    tag: 'Transport',
    description:
      'Meet-and-greet at Delhi, Mumbai, Chennai, Hyderabad, or Bengaluru airports with dedicated AC cabs for every hospital visit.',
    highlights: ['24/7 flight-tracked pickup', 'Wheelchair vans on request', 'Fixed transparent fares'],
  },
  {
    id: 'visa_desk',
    title: 'Medical Visa & Translator Desk',
    tag: 'Documentation',
    description:
      'Official hospital visa invitation letters within 24 hours, FRRO registration support, local SIM cards, and Arabic/French/Swahili/Russian translators.',
    highlights: ['Visa invitation in 24h', 'Attendant visa guidance', 'Dedicated case coordinator'],
  },
];

export const PROMOTIONAL_ADS = [
  {
    id: 'ad-cardiac',
    badge: 'Campaign Creative · Cardiac Care',
    headline: 'World-Class Heart Surgery in India at 80% Lower Cost',
    subcopy:
      'JCI & NABH-accredited cardiac centers in Delhi NCR, Chennai & Mumbai. Treatment estimate + visa letter + airport pickup + hotel & meals managed by one coordinator.',
    cta: 'Get Free Cardiac Opinion',
    specialtyPrefill: 'Cardiology & Cardiac Surgery',
    tag: 'Shareable Ad · International & Domestic',
    metrics: '24h Doctor Review · End-to-End Concierge',
  },
  {
    id: 'ad-ortho',
    badge: 'Campaign Creative · Joint & Spine',
    headline: 'Walk Pain-Free: Robotic Knee & Spine Surgery Packages',
    subcopy:
      'Transparent all-inclusive surgical packages with physiotherapy, recovery hotel stay, hygienic meals, and dedicated cab transfers.',
    cta: 'Request Ortho Quote',
    specialtyPrefill: 'Orthopedics & Joint Replacement',
    tag: 'Shareable Ad · All-Inclusive Stay',
    metrics: 'JCI Hospitals · Custom Diet & Cabs Included',
  },
  {
    id: 'ad-domestic',
    badge: 'Campaign Creative · Domestic India',
    headline: 'Skip Hospital Queues Across India — Priority Specialist Desk',
    subcopy:
      'Traveling from another state for surgery? We arrange priority OPD slots, nearby guest houses, tiffin fooding, and station/airport cabs.',
    cta: 'Book Priority Callback',
    specialtyPrefill: 'Oncology & Cancer Care',
    tag: 'Shareable Ad · Pan-India Patients',
    metrics: 'Same-Day Coordinator Call · Zero Extra Fees',
  },
];

export const COUNTRIES_LIST = [
  'India',
  'United Arab Emirates',
  'Saudi Arabia',
  'Oman',
  'Qatar',
  'Kuwait',
  'Bahrain',
  'Iraq',
  'Bangladesh',
  'Nepal',
  'Sri Lanka',
  'Kenya',
  'Nigeria',
  'Tanzania',
  'Ethiopia',
  'Uganda',
  'Ghana',
  'South Africa',
  'United Kingdom',
  'United States',
  'Canada',
  'Australia',
  'Uzbekistan',
  'Kazakhstan',
  'Afghanistan',
  'Maldives',
  'Myanmar',
  'Indonesia',
  'Malaysia',
  'Singapore',
  'Germany',
  'France',
];

export const LANGUAGES_LIST = [
  'English',
  'Hindi',
  'Arabic',
  'Bengali',
  'French',
  'Swahili',
  'Russian',
  'Uzbek',
  'Nepali',
  'Sinhala',
  'Tamil',
  'Telugu',
  'Marathi',
  'Gujarati',
  'Spanish',
];

export const COUNTRY_DIAL_CODES = [
  { label: 'India (+91)', code: '+91' },
  { label: 'UAE (+971)', code: '+971' },
  { label: 'Saudi Arabia (+966)', code: '+966' },
  { label: 'Bangladesh (+880)', code: '+880' },
  { label: 'Nepal (+977)', code: '+977' },
  { label: 'Kenya (+254)', code: '+254' },
  { label: 'Nigeria (+234)', code: '+234' },
  { label: 'Tanzania (+255)', code: '+255' },
  { label: 'Oman (+968)', code: '+968' },
  { label: 'Iraq (+964)', code: '+964' },
  { label: 'UK (+44)', code: '+44' },
  { label: 'USA / Canada (+1)', code: '+1' },
  { label: 'Uzbekistan (+998)', code: '+998' },
];
