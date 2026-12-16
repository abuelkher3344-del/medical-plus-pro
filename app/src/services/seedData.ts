import type {
  Booking,
  Branch,
  BundlePresetId,
  DialysisService,
  Doctor,
  DoctorRank,
  FacilityConfig,
  FacilityType,
  FeatureFlagsMap,
  FeatureKey,
  HospitalService,
  LabTest,
  NurseTech,
  PharmacyItem,
  PresetDefinition,
  RadiologyExam,
  SecurityGateLog,
  Specialty,
  StaffJobTitle,
  StaffMember,
  UserAccount,
  VetService,
} from '../types';

export const FACILITY_TYPE_LABELS: Record<FacilityType, string> = {
  integrated_hospital: 'مستشفى كبير متكامل',
  mega_clinics: 'مجمع عيادات ضخمة',
  polyclinic: 'مستوصف طبي شامل',
  medical_lab: 'معمل تحاليل طبية',
  radiology_center: 'مركز أشعة تخصصي',
  specialty_clinic: 'عيادة تخصصية',
  dialysis_center: 'مركز غسيل كلوي ورعاية',
  vet_hospital: 'مستشفى وعيادة بيطرية',
};

export const DOCTOR_RANKS: DoctorRank[] = [
  'طبيب امتياز',
  'طبيب مقيم',
  'أخصائي',
  'استشاري',
  'استشاري أول',
  'رئيس قسم',
  'أستاذ مساعد',
  'أستاذ دكتور',
  'طبيب بيطري أخصائي',
  'استشاري بيطري',
];

export const STAFF_JOB_TITLES: StaffJobTitle[] = [
  'مدير مستشفى',
  'نائب مدير',
  'مدير فرع',
  'مدير إداري',
  'طبيب استشاري',
  'طبيب أخصائي',
  'طبيب مقيم',
  'رئيس تمريض',
  'مشرف تمريض',
  'ممرض',
  'ممرضة',
  'فني تمريض',
  'مساعد تمريض',
  'صيدلي',
  'مساعد صيدلي',
  'أخصائي تحاليل',
  'فني مختبر',
  'أخصائي أشعة',
  'فني أشعة',
  'موظف استقبال',
  'موظف حسابات',
  'أمين خزينة',
  'محاسب',
  'فرد أمن',
  'مسؤول بوابة',
  'موظف شؤون عاملين',
  'كاتب إدخال بيانات',
  'عامل خدمات ومعاون',
  'عامل نظافة',
  'سائق إسعاف أو نقل',
];

export const FEATURE_META: Record<
  FeatureKey,
  { titleAr: string; descriptionAr: string; category: string }
> = {
  human_medicine: {
    titleAr: 'قطاع الطب البشري بالكامل',
    descriptionAr: 'القفل العام للطب البشري: عند قفله يختفي المستشفى والعيادات والمعمل والأشعة البشرية وتبقى المنظومة بيطرية فقط.',
    category: 'القطاع الرئيسي',
  },
  veterinary_clinic: {
    titleAr: 'قطاع الطب والمستشفى البيطري',
    descriptionAr: 'القفل العام للطب البيطري: عند قفله تختفي العيادة البيطرية والأطباء البيطريون تماماً من الواجهة.',
    category: 'القطاع الرئيسي',
  },
  hospital_wing: {
    titleAr: 'قسم المستشفى (الداخلي والطوارئ والعمليات والرعاية)',
    descriptionAr: 'تفعيل قسم المستشفى وحجز الغرف والأجنحة والطوارئ والعمليات والرعاية المركزة.',
    category: 'المستشفى والعيادات',
  },
  clinics_consultations: {
    titleAr: 'قسم العيادات والكشوفات الخارجية',
    descriptionAr: 'تفعيل حجز الكشوفات والاستشارات الطبية بالعيادات التخصصية.',
    category: 'المستشفى والعيادات',
  },
  multi_doctor: {
    titleAr: 'تعدد الأطباء والاستشاريين',
    descriptionAr: 'السماح بإضافة وعرض أكثر من طبيب واحد (عند القفل يعمل طبيب واحد فقط).',
    category: 'المستشفى والعيادات',
  },
  nursing_staff: {
    titleAr: 'قسم التمريض والفنيين',
    descriptionAr: 'إظهار قسم التمريض وإدارة الممرضين والممرضات وأرقام البطاقات القومية.',
    category: 'الطواقم والأمن والصيدلية',
  },
  pharmacy_division: {
    titleAr: 'قسم الصيدلية والمستلزمات الطبية',
    descriptionAr: 'تفعيل الصيدلية والأدوية والمستلزمات وإدارة المخزون والصرف.',
    category: 'الطواقم والأمن والصيدلية',
  },
  security_gates: {
    titleAr: 'قسم الأمن والسكيورتي والبوابات',
    descriptionAr: 'تفعيل إدارة أفراد الأمن والبوابات وسجل الدخول والخروج اليومي.',
    category: 'الطواقم والأمن والصيدلية',
  },
  staff_hr: {
    titleAr: 'قسم الموظفين والإداريين (HR)',
    descriptionAr: 'تفعيل إدارة الموظفين والإداريين والرقم القومي وقائمة الـ 30 وظيفة.',
    category: 'الطواقم والأمن والصيدلية',
  },
  medical_lab: {
    titleAr: 'معمل التحاليل الطبية',
    descriptionAr: 'تفعيل قائمة التحاليل والباقات وأسعارها وحجز مواعيد سحب العينات.',
    category: 'التشخيص والرعاية',
  },
  radiology_imaging: {
    titleAr: 'قسم الأشعة العادية والدقيقة والمستعصية',
    descriptionAr: 'تفعيل X-Ray والسونار والمقطعية CT والرنين MRI والأشعة التداخلية.',
    category: 'التشخيص والرعاية',
  },
  dialysis_specialized: {
    titleAr: 'وحدات الغسيل الكلوي والرعاية المتخصصة',
    descriptionAr: 'تفعيل حجز جلسات الغسيل الكلوي (HD/HDF) والقساطر والرعاية المتوسطة.',
    category: 'التشخيص والرعاية',
  },
  multi_branch: {
    titleAr: 'تعدد الفروع',
    descriptionAr: 'السماح بإضافة واختيار أكثر من فرع للمنشأة (عند القفل يظهر الفرع الرئيسي فقط).',
    category: 'الإدارة والتقارير',
  },
  reports_a4_print: {
    titleAr: 'التقارير وكشوفات الحسابات والطباعة A4',
    descriptionAr: 'تفعيل تبويب التقارير المالية وإعادة طباعة الفواتير وكشوفات الحساب A4.',
    category: 'الإدارة والتقارير',
  },
  accounts_auth: {
    titleAr: 'نظام الحسابات وتسجيل الدخول للمرضى والموظفين',
    descriptionAr: 'تفعيل إنشاء حسابات المرضى والموظفين وتسجيل الدخول (مع بقاء بوابة المالك).',
    category: 'الإدارة والتقارير',
  },
};

export const ALL_FEATURE_KEYS: FeatureKey[] = Object.keys(FEATURE_META) as FeatureKey[];

export function getEffectiveFlags(flags: FeatureFlagsMap) {
  const human = flags.human_medicine;
  const vet = flags.veterinary_clinic;
  return {
    human,
    vet,
    hospital: human && flags.hospital_wing,
    clinics: human && flags.clinics_consultations,
    doctors: (human && flags.clinics_consultations) || vet,
    nursing: flags.nursing_staff,
    pharmacy: flags.pharmacy_division,
    security: flags.security_gates,
    staffHr: flags.staff_hr,
    lab: human && flags.medical_lab,
    radiology: human && flags.radiology_imaging,
    dialysis: human && flags.dialysis_specialized,
    multiBranch: flags.multi_branch,
    multiDoctor: flags.multi_doctor,
    reports: flags.reports_a4_print,
    accounts: flags.accounts_auth,
  };
}

export const BUNDLE_PRESETS: Record<BundlePresetId, PresetDefinition> = {
  small_clinic: {
    nameAr: 'باقة عيادة صغيرة',
    descriptionAr: 'تشغيل الطب البشري والعيادات لطبيب واحد وفرع واحد والطباعة A4 وقفل الباقي تماماً.',
    flags: {
      human_medicine: true,
      veterinary_clinic: false,
      hospital_wing: false,
      clinics_consultations: true,
      multi_doctor: false,
      nursing_staff: false,
      pharmacy_division: false,
      security_gates: false,
      staff_hr: false,
      medical_lab: false,
      radiology_imaging: false,
      dialysis_specialized: false,
      multi_branch: false,
      reports_a4_print: true,
      accounts_auth: false,
    },
  },
  lab_radiology: {
    nameAr: 'باقة معمل تحاليل / مركز أشعة',
    descriptionAr: 'تفعيل معمل التحاليل والأشعة والفنيين والتمريض والحسابات والتقارير وقفل العيادات والمستشفى والبيطري.',
    flags: {
      human_medicine: true,
      veterinary_clinic: false,
      hospital_wing: false,
      clinics_consultations: false,
      multi_doctor: false,
      nursing_staff: true,
      pharmacy_division: false,
      security_gates: false,
      staff_hr: true,
      medical_lab: true,
      radiology_imaging: true,
      dialysis_specialized: false,
      multi_branch: false,
      reports_a4_print: true,
      accounts_auth: true,
    },
  },
  polyclinic_complex: {
    nameAr: 'باقة مستوصف / عيادات ضخمة',
    descriptionAr: 'تفعيل العيادات والأطباء والتمريض والصيدلية والموظفين والمعمل والأشعة والفروع والتقارير.',
    flags: {
      human_medicine: true,
      veterinary_clinic: false,
      hospital_wing: false,
      clinics_consultations: true,
      multi_doctor: true,
      nursing_staff: true,
      pharmacy_division: true,
      security_gates: true,
      staff_hr: true,
      medical_lab: true,
      radiology_imaging: true,
      dialysis_specialized: false,
      multi_branch: true,
      reports_a4_print: true,
      accounts_auth: true,
    },
  },
  human_only: {
    nameAr: 'باقة الطب البشري الكامل (قفل البيطري)',
    descriptionAr: 'تفعيل المستشفى البشري وكل أقسامه والأطباء والصيدلية والأمن والموظفين وإزالة البيطري تماماً.',
    flags: {
      human_medicine: true,
      veterinary_clinic: false,
      hospital_wing: true,
      clinics_consultations: true,
      multi_doctor: true,
      nursing_staff: true,
      pharmacy_division: true,
      security_gates: true,
      staff_hr: true,
      medical_lab: true,
      radiology_imaging: true,
      dialysis_specialized: true,
      multi_branch: true,
      reports_a4_print: true,
      accounts_auth: true,
    },
  },
  vet_only: {
    nameAr: 'باقة المستشفى والعيادة البيطرية فقط (قفل البشري)',
    descriptionAr: 'إخفاء الطب البشري بالكامل (عيادات، مستشفى، معمل، أشعة بشرية، غسيل) والعمل كمنظومة بيطرية خالصة.',
    flags: {
      human_medicine: false,
      veterinary_clinic: true,
      hospital_wing: false,
      clinics_consultations: false,
      multi_doctor: true,
      nursing_staff: true,
      pharmacy_division: true,
      security_gates: true,
      staff_hr: true,
      medical_lab: false,
      radiology_imaging: false,
      dialysis_specialized: false,
      multi_branch: true,
      reports_a4_print: true,
      accounts_auth: true,
    },
  },
  full_hospital: {
    nameAr: 'باقة مستشفى متكامل (فتح الكل)',
    descriptionAr: 'فتح جميع الأقسام البشرية والبيطرية والمستشفى والصيدلية والأمن والموظفين والفروع بلا قيود.',
    flags: {
      human_medicine: true,
      veterinary_clinic: true,
      hospital_wing: true,
      clinics_consultations: true,
      multi_doctor: true,
      nursing_staff: true,
      pharmacy_division: true,
      security_gates: true,
      staff_hr: true,
      medical_lab: true,
      radiology_imaging: true,
      dialysis_specialized: true,
      multi_branch: true,
      reports_a4_print: true,
      accounts_auth: true,
    },
  },
};

export function getCairoFutureDateStr(daysAhead = 0): string {
  const target = new Date(Date.now() + daysAhead * 86400 * 1000);
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Cairo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(target);
}

export function getArabicDayName(dateStr: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return '';
  const dt = new Date(`${dateStr}T12:00:00Z`);
  return new Intl.DateTimeFormat('ar-EG', {
    timeZone: 'Africa/Cairo',
    weekday: 'long',
  }).format(dt);
}

export function formatArabicTime12h(timeStr: string): string {
  const m = /^(\d{2}):(\d{2})$/.exec(timeStr.trim());
  if (!m) return timeStr;
  const h24 = Number(m[1]);
  const mm = m[2];
  const period = h24 >= 12 ? 'م' : 'ص';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${String(h12).padStart(2, '0')}:${mm} ${period}`;
}

export interface LocalUserRecord extends UserAccount {
  password: string;
}

export interface LocalDatabaseState {
  facility: FacilityConfig;
  featureFlags: FeatureFlagsMap;
  branches: Branch[];
  specialties: Specialty[];
  doctors: Doctor[];
  nursingStaff: NurseTech[];
  hospitalServices: HospitalService[];
  pharmacyItems: PharmacyItem[];
  staffMembers: StaffMember[];
  securityLogs: SecurityGateLog[];
  labTests: LabTest[];
  radiologyExams: RadiologyExam[];
  dialysisServices: DialysisService[];
  vetServices: VetService[];
  users: LocalUserRecord[];
  bookings: Booking[];
}

export function createInitialSeedState(): LocalDatabaseState {
  const tomorrow = getCairoFutureDateStr(1);
  const dayAfter = getCairoFutureDateStr(2);
  const nowIso = new Date().toISOString();

  return {
    facility: {
      id: 'main',
      nameAr: 'ميديكال بلس برو — MedicalPlus Pro',
      nameEn: 'MedicalPlus Pro Integrated Healthcare',
      facilityType: 'integrated_hospital',
      taglineAr: 'المنظومة الطبية والبيطرية المتكاملة — مستشفى، عيادات، صيدلية، أمن، معامل، أشعة، غسيل كلوي',
      logoText: 'MP+',
      address: '142 شارع 9 الرئيسي، المعادي — القاهرة، جمهورية مصر العربية',
      phone: '01022334455',
      whatsapp: '01022334455',
      workingHours: 'يومياً من 09:00 صباحاً حتى 11:00 مساءً (الطوارئ 24 ساعة)',
      currency: 'EGP',
      defaultMode: 'both',
    },
    featureFlags: { ...BUNDLE_PRESETS.full_hospital.flags },
    branches: [
      {
        id: 'br-maadi',
        nameAr: 'الفرع الرئيسي — المعادي',
        nameEn: 'Maadi Main Medical Complex',
        governorate: 'القاهرة',
        address: '142 شارع 9، المعادي، القاهرة',
        phone: '01022334455',
        whatsapp: '01022334455',
        workingHours: '09:00 - 23:00',
        isActive: true,
      },
      {
        id: 'br-nasr',
        nameAr: 'فرع مدينة نصر التخصصي',
        nameEn: 'Nasr City Specialty Center',
        governorate: 'القاهرة',
        address: '38 شارع عباس العقاد، مدينة نصر، القاهرة',
        phone: '01144556677',
        whatsapp: '01144556677',
        workingHours: '10:00 - 22:00',
        isActive: true,
      },
    ],
    specialties: [
      { id: 'spec-internal', nameAr: 'الباطنة', nameEn: 'Internal Medicine', sector: 'human', iconName: 'Stethoscope', descriptionAr: 'تشخيص ومتابعة أمراض الباطنة المزمنة والحادة', isActive: true },
      { id: 'spec-surgery', nameAr: 'الجراحة العامة', nameEn: 'General Surgery', sector: 'human', iconName: 'Scissors', descriptionAr: 'جراحات عامة ومناظير واستشارات ما قبل وبعد العمليات', isActive: true },
      { id: 'spec-derma', nameAr: 'الجلدية والتناسلية', nameEn: 'Dermatology', sector: 'human', iconName: 'Sparkles', descriptionAr: 'علاج الأمراض الجلدية والتجميل والليزر الطبي', isActive: true },
      { id: 'spec-dental', nameAr: 'طب وجراحة الأسنان', nameEn: 'Dentistry', sector: 'human', iconName: 'Smile', descriptionAr: 'علاج الجذور، التركيبات، زراعة وتجميل الأسنان', isActive: true },
      { id: 'spec-urology', nameAr: 'الكلى والمسالك البولية', nameEn: 'Nephrology & Urology', sector: 'human', iconName: 'Droplets', descriptionAr: 'أمراض الكلى والمسالك البولية وتفتيت الحصوات', isActive: true },
      { id: 'spec-hepatology', nameAr: 'الكبد والجهاز الهضمي', nameEn: 'Hepatology & GI', sector: 'human', iconName: 'Activity', descriptionAr: 'مناظير الجهاز الهضمي وعلاج أمراض الكبد والقولون', isActive: true },
      { id: 'spec-dialysis', nameAr: 'الغسيل الكلوي', nameEn: 'Renal Dialysis', sector: 'human', iconName: 'HeartPulse', descriptionAr: 'جلسات الاستصفاء الدموي ووحدات HDF عالية الكفاءة', isActive: true },
      { id: 'spec-obgyn', nameAr: 'النساء والتوليد', nameEn: 'OB-GYN', sector: 'human', iconName: 'Baby', descriptionAr: 'متابعة الحمل، السونار رباعي الأبعاد، وأمراض النساء', isActive: true },
      { id: 'spec-pediatrics', nameAr: 'الأطفال وحديثي الولادة', nameEn: 'Pediatrics', sector: 'human', iconName: 'HeartHandshake', descriptionAr: 'متابعة النمو، التطعيمات، ورعاية حديثي الولادة', isActive: true },
      { id: 'spec-ortho', nameAr: 'العظام والمفاصل', nameEn: 'Orthopedics', sector: 'human', iconName: 'Bone', descriptionAr: 'علاج الكسور، خشونة المفاصل، وإصابات الملاعب', isActive: true },
      { id: 'spec-cardio', nameAr: 'القلب والأوعية الدموية', nameEn: 'Cardiology', sector: 'human', iconName: 'Heart', descriptionAr: 'رسم القلب، الإيكو، ومتابعة ضغط الدم والشرايين', isActive: true },
      { id: 'spec-neuro', nameAr: 'المخ والأعصاب', nameEn: 'Neurology', sector: 'human', iconName: 'Brain', descriptionAr: 'علاج الصداع المزمن، الصرع، وأمراض الأعصاب الطرفية', isActive: true },
      { id: 'spec-ophtha', nameAr: 'الرمد', nameEn: 'Ophthalmology', sector: 'human', iconName: 'Eye', descriptionAr: 'فحص قاع العين، قياس النظر، وجراحات المياه البيضاء', isActive: true },
      { id: 'spec-ent', nameAr: 'الأنف والأذن والحنجرة', nameEn: 'ENT', sector: 'human', iconName: 'Ear', descriptionAr: 'مناظير الأنف والأذن وعلاج التهابات الجيوب الأنفية', isActive: true },
      { id: 'spec-er', nameAr: 'الطوارئ', nameEn: 'Emergency Medicine', sector: 'human', iconName: 'Siren', descriptionAr: 'استقبال الحالات الحرجة والطوارئ الطبية على مدار الساعة', isActive: true },
      { id: 'spec-vet', nameAr: 'العيادة البيطرية', nameEn: 'Veterinary Clinic', sector: 'vet', iconName: 'PawPrint', descriptionAr: 'رعاية طبية وجراحية وتحصينات متكاملة للحيوانات الأليفة', isActive: true },
    ],
    doctors: [
      { id: 'doc-1', nameAr: 'أ.د. طارق عبد الرحمن', titleAr: 'استشاري أول الباطنة والسكر', rankAr: 'استشاري أول', specialtyId: 'spec-internal', branchId: 'br-maadi', sector: 'human', consultationPrice: 450, followupPrice: 150, slotDurationMinutes: 20, workStart: '10:00', workEnd: '22:00', workDays: 'السبت - الخميس', bioAr: 'زميل الكلية الملكية للأطباء — خبرة 18 عاماً في أمراض الباطنة والغدد الصماء', isActive: true },
      { id: 'doc-2', nameAr: 'د. سمر محمود الشريف', titleAr: 'أخصائية الباطنة والمناعة', rankAr: 'أخصائي', specialtyId: 'spec-internal', branchId: 'br-nasr', sector: 'human', consultationPrice: 350, followupPrice: 120, slotDurationMinutes: 20, workStart: '11:00', workEnd: '21:00', workDays: 'الأحد - الخميس', bioAr: 'متخصصة في أمراض المناعة واضطرابات التمثيل الغذائي', isActive: true },
      { id: 'doc-3', nameAr: 'أ.د. خالد مصطفى المنشاوي', titleAr: 'أستاذ الجراحة العامة والمناظير', rankAr: 'أستاذ دكتور', specialtyId: 'spec-surgery', branchId: 'br-maadi', sector: 'human', consultationPrice: 500, followupPrice: 180, slotDurationMinutes: 20, workStart: '12:00', workEnd: '22:00', workDays: 'السبت - الأربعاء', bioAr: 'استشاري جراحات المناظير المتقدمة والغدة الدرقية', isActive: true },
      { id: 'doc-4', nameAr: 'د. نيرة حسن الفقي', titleAr: 'استشاري الجلدية والليزر', rankAr: 'استشاري', specialtyId: 'spec-derma', branchId: 'br-maadi', sector: 'human', consultationPrice: 400, followupPrice: 140, slotDurationMinutes: 20, workStart: '11:00', workEnd: '22:00', workDays: 'السبت - الخميس', bioAr: 'خبرة في علاج الأمراض الجلدية التخصصية والعناية بالبشرة', isActive: true },
      { id: 'doc-5', nameAr: 'د. كريم عادل زكي', titleAr: 'استشاري طب وجراحة الأسنان', rankAr: 'استشاري', specialtyId: 'spec-dental', branchId: 'br-maadi', sector: 'human', consultationPrice: 300, followupPrice: 100, slotDurationMinutes: 30, workStart: '10:00', workEnd: '22:00', workDays: 'السبت - الخميس', bioAr: 'زراعة الأسنان الفورية وتقويم وتركيبات الزيركون', isActive: true },
      { id: 'doc-6', nameAr: 'أ.د. هشام فؤاد نصار', titleAr: 'رئيس قسم الكلى والغسيل الكلوي', rankAr: 'رئيس قسم', specialtyId: 'spec-urology', branchId: 'br-maadi', sector: 'human', consultationPrice: 480, followupPrice: 160, slotDurationMinutes: 20, workStart: '10:00', workEnd: '21:00', workDays: 'السبت - الخميس', bioAr: 'رئيس وحدة أمراض الكلى والاستصفاء الدموي', isActive: true },
      { id: 'doc-7', nameAr: 'أ.د. مجدي إبراهيم سلامة', titleAr: 'أستاذ الكبد والجهاز الهضمي', rankAr: 'أستاذ دكتور', specialtyId: 'spec-hepatology', branchId: 'br-nasr', sector: 'human', consultationPrice: 500, followupPrice: 180, slotDurationMinutes: 20, workStart: '12:00', workEnd: '22:00', workDays: 'السبت - الأربعاء', bioAr: 'مناظير المعدة والقولون وعلاج أمراض الكبد الفيروسية والدهنية', isActive: true },
      { id: 'doc-8', nameAr: 'د. رانيا صلاح الدين', titleAr: 'استشاري النساء والتوليد', rankAr: 'استشاري', specialtyId: 'spec-obgyn', branchId: 'br-maadi', sector: 'human', consultationPrice: 420, followupPrice: 150, slotDurationMinutes: 20, workStart: '11:00', workEnd: '22:00', workDays: 'السبت - الخميس', bioAr: 'متابعة الحمل عالي الخطورة والولادة الآمنة', isActive: true },
      { id: 'doc-9', nameAr: 'د. شريف محمد عزمي', titleAr: 'أستاذ مساعد طب الأطفال', rankAr: 'أستاذ مساعد', specialtyId: 'spec-pediatrics', branchId: 'br-nasr', sector: 'human', consultationPrice: 350, followupPrice: 120, slotDurationMinutes: 20, workStart: '10:00', workEnd: '22:00', workDays: 'السبت - الخميس', bioAr: 'رعاية المبتسرين وحساسية الصدر والتغذية العلاجية للأطفال', isActive: true },
      { id: 'doc-10', nameAr: 'أ.د. وائل حسني الدسوقي', titleAr: 'استشاري أول جراحة العظام والمفاصل', rankAr: 'استشاري أول', specialtyId: 'spec-ortho', branchId: 'br-maadi', sector: 'human', consultationPrice: 450, followupPrice: 150, slotDurationMinutes: 20, workStart: '12:00', workEnd: '22:00', workDays: 'السبت - الخميس', bioAr: 'جراحات المناظير وتغيير المفاصل وإصابات الملاعب', isActive: true },
      { id: 'doc-11', nameAr: 'أ.د. أيمن رشدي الجندي', titleAr: 'رئيس قسم القلب والأوعية الدموية', rankAr: 'رئيس قسم', specialtyId: 'spec-cardio', branchId: 'br-maadi', sector: 'human', consultationPrice: 550, followupPrice: 200, slotDurationMinutes: 25, workStart: '11:00', workEnd: '22:00', workDays: 'السبت - الأربعاء', bioAr: 'قسطرة القلب التشخيصية والإيكو ومتابعة قصور الشرايين', isActive: true },
      { id: 'doc-12', nameAr: 'د. عمرو نبيل فكري', titleAr: 'استشاري المخ والأعصاب', rankAr: 'استشاري', specialtyId: 'spec-neuro', branchId: 'br-nasr', sector: 'human', consultationPrice: 480, followupPrice: 160, slotDurationMinutes: 25, workStart: '13:00', workEnd: '22:00', workDays: 'الأحد - الخميس', bioAr: 'تخطيط المخ الكهربائي وعلاج السكتات الدماغية والصداع', isActive: true },
      { id: 'doc-13', nameAr: 'د. مريم جرجس حنا', titleAr: 'أخصائية طب وجراحة العيون (الرمد)', rankAr: 'أخصائي', specialtyId: 'spec-ophtha', branchId: 'br-maadi', sector: 'human', consultationPrice: 380, followupPrice: 130, slotDurationMinutes: 20, workStart: '10:00', workEnd: '21:00', workDays: 'السبت - الخميس', bioAr: 'فحص الشبكية والليزك وجراحات المياه البيضاء', isActive: true },
      { id: 'doc-14', nameAr: 'د. باسم أحمد الشاذلي', titleAr: 'استشاري بيطري وجراحة أليفة', rankAr: 'استشاري بيطري', specialtyId: 'spec-vet', branchId: 'br-maadi', sector: 'vet', consultationPrice: 280, followupPrice: 100, slotDurationMinutes: 30, workStart: '10:00', workEnd: '22:00', workDays: 'السبت - الخميس', bioAr: 'الطب الباطني والجراحي للقطط والكلاب والحيوانات الأليفة', isActive: true },
    ],
    nursingStaff: [
      { id: 'nur-1', nameAr: 'أ. فاطمة السيد حسن', roleTitle: 'تمريض عيادات', departmentName: 'العيادات الخارجية', branchId: 'br-maadi', phone: '01011223344', shiftHours: 'صباحي 09:00 - 17:00', isActive: true },
      { id: 'nur-2', nameAr: 'أ. منى عبد العزيز علي', roleTitle: 'سحب عينات معمل', departmentName: 'معمل التحاليل الطبية', branchId: 'br-maadi', phone: '01122334455', shiftHours: 'صباحي 08:00 - 16:00', isActive: true },
      { id: 'nur-3', nameAr: 'م. إسلام حسام الدين', roleTitle: 'فني أشعة', departmentName: 'قسم الأشعة المقطعية والرنين', branchId: 'br-maadi', phone: '01233445566', shiftHours: 'مسائي 14:00 - 22:00', isActive: true },
      { id: 'nur-4', nameAr: 'أ. سارة محمود لطفي', roleTitle: 'تمريض غسيل كلوي', departmentName: 'وحدة الغسيل الكلوي', branchId: 'br-maadi', phone: '01544556677', shiftHours: 'صباحي 08:00 - 16:00', isActive: true },
      { id: 'nur-5', nameAr: 'أ. أحمد رمضان عبد الله', roleTitle: 'تمريض عمليات', departmentName: 'جناح العمليات والطوارئ', branchId: 'br-maadi', phone: '01099887766', shiftHours: 'شفت ليلي 18:00 - 02:00', isActive: true },
      { id: 'nur-6', nameAr: 'أ. يارا مصطفى كمال', roleTitle: 'سحب عينات معمل', departmentName: 'معمل فرع مدينة نصر', branchId: 'br-nasr', phone: '01155667788', shiftHours: 'صباحي 09:00 - 17:00', isActive: true },
      { id: 'nur-7', nameAr: 'م. يوسف طارق فتحي', roleTitle: 'فني أشعة', departmentName: 'وحدة الأشعة العادية والبانوراما', branchId: 'br-nasr', phone: '01266778899', shiftHours: 'مسائي 13:00 - 21:00', isActive: true },
      { id: 'nur-8', nameAr: 'أ. هبة الله جمال', roleTitle: 'تمريض عيادات', departmentName: 'العيادة البيطرية والتجهيز', branchId: 'br-maadi', phone: '01033445599', shiftHours: 'صباحي 10:00 - 18:00', isActive: true },
    ],
    hospitalServices: [
      { id: 'hosp-ward-1', nameAr: 'إقامة داخلية (غرفة فندقية مفردة — يوم)', wingCategory: 'الأقسام الداخلية', unitId: 'hosp-room-101', unitNameAr: 'القسم الداخلي — غرفة 101', priceEgp: 1800, durationMinutes: 60, notesAr: 'تشمل الرعاية التمريضية والوجبات الطبية ومتابعة الطبيب المقيم', isActive: true },
      { id: 'hosp-vip-1', nameAr: 'جناح فندقي VIP متكامل (يوم)', wingCategory: 'الأقسام الداخلية', unitId: 'hosp-vip-201', unitNameAr: 'الجناح الفندقي 201', priceEgp: 3500, durationMinutes: 60, notesAr: 'غرفة فندقية بمرافق + متابعة تمريضية مخصصة على مدار الساعة', isActive: true },
      { id: 'hosp-er-1', nameAr: 'استقبال طوارئ وإسعاف أولي وملاحظة (4 ساعات)', wingCategory: 'الطوارئ', unitId: 'hosp-er-bay1', unitNameAr: 'وحدة الطوارئ السريعة', priceEgp: 650, durationMinutes: 60, notesAr: 'تقييم فوري، تخطيط قلب، محاليل وملاحظة طوارئ', isActive: true },
      { id: 'hosp-or-1', nameAr: 'حجز غرفة عمليات كبرى مجهزة (ساعة واحدة)', wingCategory: 'العمليات', unitId: 'hosp-or-1', unitNameAr: 'جناح العمليات الرئيسي OR-1', priceEgp: 6500, durationMinutes: 90, notesAr: 'تجهيز تعقيم كامل وأجهزة تخدير وإفاقة متكاملة', isActive: true },
      { id: 'hosp-icu-1', nameAr: 'حجز سرير رعاية مركزة (ICU — 24 ساعة)', wingCategory: 'الرعاية المركزة', unitId: 'hosp-icu-1', unitNameAr: 'وحدة الرعاية المركزة ICU-1', priceEgp: 4200, durationMinutes: 120, notesAr: 'مراقبة علامات حيوية، تنفس صناعي عند الحاجة، ورعاية أطباء الرعاية', isActive: true },
      { id: 'hosp-nicu-1', nameAr: 'حضانة حديثي الولادة ومبتسرين (NICU — يوم)', wingCategory: 'الوحدات المتخصصة', unitId: 'hosp-nicu-1', unitNameAr: 'وحدة المبتسرين NICU', priceEgp: 2900, durationMinutes: 120, notesAr: 'حضانة متكاملة مع متابعة استشاري الأطفال وحديثي الولادة', isActive: true },
    ],
    pharmacyItems: [
      { id: 'ph-1', code: 'MED-101', nameAr: 'أوجمنتين 1 جم أقراص (Augmentin 1g - 14 Tab)', category: 'أدوية', stockQty: 85, priceEgp: 195, requiresPrescription: true, expiryDate: '2027-08-01', notesAr: 'مضاد حيوي واسع المجال — يُصرف بروشتة', isActive: true },
      { id: 'ph-2', code: 'MED-102', nameAr: 'بانادول إكسترا (Panadol Extra - 24 Tab)', category: 'أدوية', stockQty: 140, priceEgp: 68, requiresPrescription: false, expiryDate: '2028-02-01', notesAr: 'مسكن وخافض حرارة', isActive: true },
      { id: 'ph-3', code: 'MED-103', nameAr: 'كونكور 5 مجم (Concor 5mg - 30 Tab)', category: 'أدوية', stockQty: 64, priceEgp: 115, requiresPrescription: true, expiryDate: '2027-11-01', notesAr: 'لتنظيم ضغط الدم وضربات القلب', isActive: true },
      { id: 'ph-4', code: 'MED-104', nameAr: 'جلوكوفاج 1000 مجم XR (Glucophage XR)', category: 'أدوية', stockQty: 90, priceEgp: 130, requiresPrescription: true, expiryDate: '2027-09-15', notesAr: 'منظم سكر الدم', isActive: true },
      { id: 'ph-5', code: 'SUP-201', nameAr: 'جهاز قياس سكر الدم بالدمج مع 50 شريط', category: 'مستلزمات طبية', stockQty: 28, priceEgp: 780, requiresPrescription: false, expiryDate: '2028-12-01', notesAr: 'ضمان 3 سنوات', isActive: true },
      { id: 'ph-6', code: 'SUP-202', nameAr: 'جهاز نيبولايزر استنشاق للأطفال والكبار', category: 'مستلزمات طبية', stockQty: 19, priceEgp: 950, requiresPrescription: false, expiryDate: '2029-01-01', notesAr: 'شامل الماسك والأنبوب', isActive: true },
      { id: 'ph-7', code: 'INF-301', nameAr: 'محلول ملحي وريدي معقم 500 مل + جهاز وريد', category: 'محاليل وحقن', stockQty: 120, priceEgp: 55, requiresPrescription: true, expiryDate: '2027-06-01', notesAr: 'استخدام وريدي بالمستشفى أو العيادة', isActive: true },
      { id: 'ph-8', code: 'ER-401', nameAr: 'حقيبة إسعافات أولية متكاملة (42 قطعة)', category: 'عناية وطوارئ', stockQty: 35, priceEgp: 390, requiresPrescription: false, expiryDate: '2028-05-01', notesAr: 'شاش معقم، بيتادين، رباط ضاغط، لاصق طبي', isActive: true },
    ],
    staffMembers: [
      { id: 'stf-1', fullName: 'د. عادل محمود الشربيني', nationalId: '28104120102345', jobTitle: 'مدير مستشفى', division: 'admin', departmentOrGate: 'الإدارة العليا للمستشفى', branchId: 'br-maadi', phone: '01011122233', shiftHours: 'صباحي 09:00 - 17:00', isActive: true, loginEmail: 'admin@medicalplus.eg', createdAt: nowIso },
      { id: 'stf-2', fullName: 'أ. فاطمة السيد حسن', nationalId: '29306150104512', jobTitle: 'رئيس تمريض', division: 'nursing', departmentOrGate: 'العيادات الخارجية', branchId: 'br-maadi', phone: '01011223344', shiftHours: 'صباحي 09:00 - 17:00', isActive: true, loginEmail: '', createdAt: nowIso },
      { id: 'stf-3', fullName: 'أ. منى عبد العزيز علي', nationalId: '29508200105519', jobTitle: 'أخصائي تحاليل', division: 'lab', departmentOrGate: 'معمل التحاليل الطبية', branchId: 'br-maadi', phone: '01122334455', shiftHours: 'صباحي 08:00 - 16:00', isActive: true, loginEmail: '', createdAt: nowIso },
      { id: 'stf-4', fullName: 'م. إسلام حسام الدين', nationalId: '29111030106687', jobTitle: 'فني أشعة', division: 'radiology', departmentOrGate: 'قسم الأشعة المقطعية والرنين', branchId: 'br-maadi', phone: '01233445566', shiftHours: 'مسائي 14:00 - 22:00', isActive: true, loginEmail: '', createdAt: nowIso },
      { id: 'stf-5', fullName: 'أ. سارة محمود لطفي', nationalId: '29602140107731', jobTitle: 'ممرضة', division: 'nursing', departmentOrGate: 'وحدة الغسيل الكلوي', branchId: 'br-maadi', phone: '01544556677', shiftHours: 'صباحي 08:00 - 16:00', isActive: true, loginEmail: '', createdAt: nowIso },
      { id: 'stf-6', fullName: 'أ. أحمد رمضان عبد الله', nationalId: '29009250108844', jobTitle: 'ممرض', division: 'nursing', departmentOrGate: 'جناح العمليات والطوارئ', branchId: 'br-maadi', phone: '01099887766', shiftHours: 'ليلي 18:00 - 02:00', isActive: true, loginEmail: '', createdAt: nowIso },
      { id: 'stf-7', fullName: 'د. نسمة خالد صبري', nationalId: '29403180109922', jobTitle: 'صيدلي', division: 'pharmacy', departmentOrGate: 'الصيدلية الرئيسية — الدور الأرضي', branchId: 'br-maadi', phone: '01077889911', shiftHours: 'صباحي 09:00 - 17:00', isActive: true, loginEmail: '', createdAt: nowIso },
      { id: 'stf-8', fullName: 'أ. رامي محسن توفيق', nationalId: '29207090101165', jobTitle: 'مساعد صيدلي', division: 'pharmacy', departmentOrGate: 'صيدلية الطوارئ', branchId: 'br-maadi', phone: '01188990022', shiftHours: 'مسائي 17:00 - 01:00', isActive: true, loginEmail: '', createdAt: nowIso },
      { id: 'stf-9', fullName: 'أ. ياسمين محمد عزت', nationalId: '29705110103398', jobTitle: 'موظف استقبال', division: 'admin', departmentOrGate: 'الاستقبال الرئيسي والحجز', branchId: 'br-maadi', phone: '01144556688', shiftHours: 'صباحي 09:00 - 17:00', isActive: true, loginEmail: 'reception@medicalplus.eg', createdAt: nowIso },
      { id: 'stf-10', fullName: 'أ. محمود فتحي البنا', nationalId: '28812200102247', jobTitle: 'محاسب', division: 'admin', departmentOrGate: 'الحسابات والخزينة', branchId: 'br-maadi', phone: '01222334488', shiftHours: 'صباحي 09:00 - 17:00', isActive: true, loginEmail: '', createdAt: nowIso },
      { id: 'stf-11', fullName: 'كابتن/ حسام عبد الجواد', nationalId: '28501150104439', jobTitle: 'مسؤول بوابة', division: 'security', departmentOrGate: 'البوابة الرئيسية (بوابة 1)', branchId: 'br-maadi', phone: '01066554433', shiftHours: 'نوبة أ 08:00 - 20:00', isActive: true, loginEmail: '', createdAt: nowIso },
      { id: 'stf-12', fullName: 'أ. علاء الدين ربيع', nationalId: '29004040107718', jobTitle: 'فرد أمن', division: 'security', departmentOrGate: 'بوابة الطوارئ والإسعاف (بوابة 2)', branchId: 'br-maadi', phone: '01555443322', shiftHours: 'نوبة ب 20:00 - 08:00', isActive: true, loginEmail: '', createdAt: nowIso },
    ],
    securityLogs: [
      { id: 'sec-1', gateName: 'البوابة الرئيسية (بوابة 1)', guardName: 'كابتن/ حسام عبد الجواد', visitorOrPlate: 'زائر: م. سامح طارق (مراجعة إدارية)', logType: 'دخول', notes: 'تسجيل بطاقة الزائر وتسليم تصريح دخول', createdAt: nowIso },
      { id: 'sec-2', gateName: 'بوابة الطوارئ والإسعاف (بوابة 2)', guardName: 'أ. علاء الدين ربيع', visitorOrPlate: 'سيارة إسعاف رقم (ط م ر 458)', logType: 'دخول', notes: 'وصول حالة طوارئ وتأمين مسار الطوارئ', createdAt: nowIso },
      { id: 'sec-3', gateName: 'بوابة العيادات الخارجية', guardName: 'كابتن/ حسام عبد الجواد', visitorOrPlate: 'شحنة مستلزمات الصيدلية — شركة المتحدة', logType: 'دخول', notes: 'فحص إذن التوريد وتوجيهها لمخزن الصيدلية', createdAt: nowIso },
      { id: 'sec-4', gateName: 'البوابة الرئيسية (بوابة 1)', guardName: 'كابتن/ حسام عبد الجواد', visitorOrPlate: 'مركبة (ق س ن 812)', logType: 'خروج', notes: 'انتهاء الزيارة ومغادرة الجراج', createdAt: nowIso },
    ],
    labTests: [
      { id: 'lab-cbc', code: 'CBC-01', nameAr: 'صورة دم كاملة (CBC)', category: 'تحاليل دم ووظائف', priceEgp: 180, durationMinutes: 15, sampleType: 'دم وريدي (EDTA)', preparationAr: 'لا يشترط الصيام', turnaroundHours: 3, isPackage: false, isActive: true },
      { id: 'lab-lft', code: 'LFT-02', nameAr: 'وظائف كبد كاملة (ALT/AST/Bilirubin/Albumin)', category: 'تحاليل دم ووظائف', priceEgp: 420, durationMinutes: 15, sampleType: 'دم وريدي (Serum)', preparationAr: 'يفضل صيام 6 ساعات', turnaroundHours: 4, isPackage: false, isActive: true },
      { id: 'lab-kft', code: 'KFT-03', nameAr: 'وظائف كلى كاملة (Urea/Creatinine/Uric Acid)', category: 'تحاليل دم ووظائف', priceEgp: 340, durationMinutes: 15, sampleType: 'دم وريدي (Serum)', preparationAr: 'لا يشترط الصيام', turnaroundHours: 4, isPackage: false, isActive: true },
      { id: 'lab-lipid', code: 'LIP-04', nameAr: 'ملف دهون كامل (Lipid Profile)', category: 'تحاليل دم ووظائف', priceEgp: 360, durationMinutes: 15, sampleType: 'دم وريدي', preparationAr: 'صيام 12 ساعة (ماء فقط مسموح)', turnaroundHours: 4, isPackage: false, isActive: true },
      { id: 'lab-esr', code: 'CRP-05', nameAr: 'دلالات التهاب (CRP & ESR)', category: 'تحاليل دم ووظائف', priceEgp: 260, durationMinutes: 15, sampleType: 'دم وريدي', preparationAr: 'لا يشترط الصيام', turnaroundHours: 3, isPackage: false, isActive: true },
      { id: 'lab-hba1c', code: 'DIA-06', nameAr: 'السكر التراكمي (HbA1c)', category: 'سكر وغدد', priceEgp: 280, durationMinutes: 15, sampleType: 'دم وريدي (EDTA)', preparationAr: 'لا يشترط الصيام', turnaroundHours: 3, isPackage: false, isActive: true },
      { id: 'lab-fbs', code: 'DIA-07', nameAr: 'سكر صائم وفاطر (FBS + 2hr PP)', category: 'سكر وغدد', priceEgp: 150, durationMinutes: 20, sampleType: 'دم وريدي', preparationAr: 'صيام 8 ساعات ثم عينة بعد الأكل بساعتين', turnaroundHours: 2, isPackage: false, isActive: true },
      { id: 'lab-tsh', code: 'THY-08', nameAr: 'وظائف الغدة الدرقية كاملة (TSH, FT3, FT4)', category: 'سكر وغدد', priceEgp: 540, durationMinutes: 15, sampleType: 'دم وريدي', preparationAr: 'لا يشترط الصيام', turnaroundHours: 5, isPackage: false, isActive: true },
      { id: 'lab-vitd', code: 'VIT-09', nameAr: 'فيتامين د الكلي (Vitamin D 25-OH)', category: 'هرمونات وفيتامينات', priceEgp: 650, durationMinutes: 15, sampleType: 'دم وريدي', preparationAr: 'لا يشترط الصيام', turnaroundHours: 6, isPackage: false, isActive: true },
      { id: 'lab-vitb12', code: 'VIT-10', nameAr: 'فيتامين B12 ومخزون الحديد (Ferritin)', category: 'هرمونات وفيتامينات', priceEgp: 620, durationMinutes: 15, sampleType: 'دم وريدي', preparationAr: 'يفضل صباحاً', turnaroundHours: 6, isPackage: false, isActive: true },
      { id: 'lab-horm', code: 'HRM-11', nameAr: 'باقة هرمونات شاملة (FSH, LH, Prolactin, Testosterone)', category: 'هرمونات وفيتامينات', priceEgp: 980, durationMinutes: 20, sampleType: 'دم وريدي', preparationAr: 'ثاني أو ثالث يوم الدورة للسيدات حسب توجيه الطبيب', turnaroundHours: 8, isPackage: false, isActive: true },
      { id: 'lab-urine-cul', code: 'CUL-12', nameAr: 'مزرعة بول وحساسية مضادات حيوية', category: 'مزارع وفيروسات', priceEgp: 290, durationMinutes: 15, sampleType: 'عينة بول منتصف التبول', preparationAr: 'كوب معقم وصباحاً قبل تناول المضاد الحيوي بـ48 ساعة', turnaroundHours: 48, isPackage: false, isActive: true },
      { id: 'lab-blood-cul', code: 'CUL-13', nameAr: 'مزرعة دم شاملة (Blood Culture)', category: 'مزارع وفيروسات', priceEgp: 490, durationMinutes: 20, sampleType: 'دم وريدي معقم', preparationAr: 'سحب قبل المضادات الحيوية', turnaroundHours: 72, isPackage: false, isActive: true },
      { id: 'lab-viral', code: 'VIR-14', nameAr: 'فحص فيروسات الدم (HCV, HBsAg, HIV)', category: 'مزارع وفيروسات', priceEgp: 680, durationMinutes: 15, sampleType: 'دم وريدي', preparationAr: 'لا يشترط الصيام', turnaroundHours: 6, isPackage: false, isActive: true },
      { id: 'lab-pkg-comp', code: 'PKG-01', nameAr: 'باقة الفحص الطبي الشامل (22 تحليل أساسي)', category: 'باقات التحاليل', priceEgp: 1450, durationMinutes: 25, sampleType: 'دم + بول', preparationAr: 'صيام 10-12 ساعة قبل الحضور', turnaroundHours: 8, isPackage: true, isActive: true },
      { id: 'lab-pkg-marry', code: 'PKG-02', nameAr: 'باقة فحوصات ما قبل الزواج المعتمدة', category: 'باقات التحاليل', priceEgp: 1100, durationMinutes: 25, sampleType: 'دم وريدي', preparationAr: 'لا يشترط الصيام — إحضار بطاقة الرقم القومي', turnaroundHours: 6, isPackage: true, isActive: true },
      { id: 'lab-pkg-diab', code: 'PKG-03', nameAr: 'باقة متابعة مريض السكري والضغط', category: 'باقات التحاليل', priceEgp: 890, durationMinutes: 20, sampleType: 'دم + بول', preparationAr: 'صيام 8 ساعات', turnaroundHours: 5, isPackage: true, isActive: true },
      { id: 'lab-pkg-lk', code: 'PKG-04', nameAr: 'باقة اطمئنان الكبد والكلى الشاملة', category: 'باقات التحاليل', priceEgp: 750, durationMinutes: 20, sampleType: 'دم وريدي', preparationAr: 'يفضل صيام 6 ساعات', turnaroundHours: 5, isPackage: true, isActive: true },
    ],
    radiologyExams: [
      { id: 'rad-xr-chest', code: 'XR-01', nameAr: 'أشعة عادية على الصدر (Chest X-Ray PA/Lat)', tier: 'أشعة عادية X-Ray', deviceId: 'dev-xray-1', deviceNameAr: 'جهاز الأشعة الرقمية DR-1', priceEgp: 250, durationMinutes: 15, requiresContrast: false, preparationAr: 'خلع أي متعلقات معدنية بالصدر', isActive: true },
      { id: 'rad-xr-bone', code: 'XR-02', nameAr: 'أشعة عادية على العظام والمفاصل أو الفقرات', tier: 'أشعة عادية X-Ray', deviceId: 'dev-xray-1', deviceNameAr: 'جهاز الأشعة الرقمية DR-1', priceEgp: 300, durationMinutes: 15, requiresContrast: false, preparationAr: 'إحضار أي أشعة سابقة للمقارنة', isActive: true },
      { id: 'rad-xr-pano', code: 'XR-03', nameAr: 'أشعة بانوراما الأسنان والفكين الرقمية', tier: 'أشعة عادية X-Ray', deviceId: 'dev-pano-1', deviceNameAr: 'جهاز بانوراما الأسنان 3D', priceEgp: 350, durationMinutes: 15, requiresContrast: false, preparationAr: 'نزع النظارة والحلي المعدنية', isActive: true },
      { id: 'rad-us-abd', code: 'US-01', nameAr: 'سونار على البطن والحوض', tier: 'سونار ودوبلر وإيكو', deviceId: 'dev-us-1', deviceNameAr: 'جهاز السونار والدوبلر الملون', priceEgp: 400, durationMinutes: 20, requiresContrast: false, preparationAr: 'صيام 6 ساعات وشرب 4 أكواب ماء قبل الفحص بساعة', isActive: true },
      { id: 'rad-us-doppler', code: 'US-02', nameAr: 'دوبلر ملون على أوردة وشرايين الأطراف أو الرقبة', tier: 'سونار ودوبلر وإيكو', deviceId: 'dev-us-1', deviceNameAr: 'جهاز السونار والدوبلر الملون', priceEgp: 550, durationMinutes: 25, requiresContrast: false, preparationAr: 'لا يتطلب صياماً', isActive: true },
      { id: 'rad-us-echo', code: 'US-03', nameAr: 'إيكو على القلب (موجات صوتية للقلب)', tier: 'سونار ودوبلر وإيكو', deviceId: 'dev-echo-1', deviceNameAr: 'جهاز إيكو القلب التخصصي', priceEgp: 700, durationMinutes: 30, requiresContrast: false, preparationAr: 'ارتداء ملابس مريحة', isActive: true },
      { id: 'rad-ct-brain', code: 'CT-01', nameAr: 'أشعة مقطعية على المخ بدون صبغة (CT Brain)', tier: 'أشعة مقطعية CT', deviceId: 'dev-ct-128', deviceNameAr: 'جهاز المقطعية 128 مقطع', priceEgp: 950, durationMinutes: 20, requiresContrast: false, preparationAr: 'إزالة المعادن بمنطقة الرأس', isActive: true },
      { id: 'rad-ct-chest', code: 'CT-02', nameAr: 'أشعة مقطعية عالية الدقة على الصدر (HRCT Chest)', tier: 'أشعة مقطعية CT', deviceId: 'dev-ct-128', deviceNameAr: 'جهاز المقطعية 128 مقطع', priceEgp: 1150, durationMinutes: 20, requiresContrast: false, preparationAr: 'لا يتطلب صياماً', isActive: true },
      { id: 'rad-ct-abd-c', code: 'CT-03', nameAr: 'أشعة مقطعية على البطن والحوض بالصبغة الوريدية والفموية', tier: 'أشعة مقطعية CT', deviceId: 'dev-ct-128', deviceNameAr: 'جهاز المقطعية 128 مقطع', priceEgp: 1850, durationMinutes: 35, requiresContrast: true, preparationAr: 'صيام 6 ساعات + تحليل وظائف كلى حديث (Creatinine)', isActive: true },
      { id: 'rad-ct-coronary', code: 'CT-04', nameAr: 'أشعة مقطعية بالصبغة على شرايين القلب التاجية', tier: 'أشعة مقطعية CT', deviceId: 'dev-ct-128', deviceNameAr: 'جهاز المقطعية 128 مقطع', priceEgp: 3200, durationMinutes: 40, requiresContrast: true, preparationAr: 'صيام 6 ساعات + تحليل وظائف كلى + ضبط نبض القلب', isActive: true },
      { id: 'rad-mri-brain', code: 'MRI-01', nameAr: 'رنين مغناطيسي على المخ (MRI Brain)', tier: 'رنين مغناطيسي MRI', deviceId: 'dev-mri-15t', deviceNameAr: 'جهاز الرنين المغناطيسي 1.5 تسلا', priceEgp: 1950, durationMinutes: 35, requiresContrast: false, preparationAr: 'يُمنع وجود منظم ضربات قلب أو شظايا معدنية', isActive: true },
      { id: 'rad-mri-spine', code: 'MRI-02', nameAr: 'رنين مغناطيسي على الفقرات العنقية أو القطنية', tier: 'رنين مغناطيسي MRI', deviceId: 'dev-mri-15t', deviceNameAr: 'جهاز الرنين المغناطيسي 1.5 تسلا', priceEgp: 2100, durationMinutes: 35, requiresContrast: false, preparationAr: 'خلع جميع المعادن والبطاقات البنكية', isActive: true },
      { id: 'rad-mri-contrast', code: 'MRI-03', nameAr: 'رنين مغناطيسي بالصبغة على المفاصل أو البطن', tier: 'رنين مغناطيسي MRI', deviceId: 'dev-mri-15t', deviceNameAr: 'جهاز الرنين المغناطيسي 1.5 تسلا', priceEgp: 2850, durationMinutes: 45, requiresContrast: true, preparationAr: 'صيام 4 ساعات + تحليل كرياتينين حديث', isActive: true },
      { id: 'rad-cpx-pet', code: 'CPX-01', nameAr: 'مسح ذري بوزيتروني مقطعي شامل (PET-CT Scan)', tier: 'أشعة دقيقة ومستعصية وتداخلية', deviceId: 'dev-pet-ct', deviceNameAr: 'وحدة الطب النووي و PET-CT', priceEgp: 7800, durationMinutes: 90, requiresContrast: true, preparationAr: 'صيام تام 6-8 ساعات (ماء فقط) مع إحضار تقارير الأورام ووظائف الكلى', isActive: true },
      { id: 'rad-cpx-ir', code: 'CPX-02', nameAr: 'أشعة تداخلية وأخذ عينة موجهة بالمقطعية/السونار', tier: 'أشعة دقيقة ومستعصية وتداخلية', deviceId: 'dev-ir-suite', deviceNameAr: 'جناح الأشعة التداخلية', priceEgp: 4500, durationMinutes: 60, requiresContrast: true, preparationAr: 'صيام 8 ساعات + تحاليل سيولة الدم (PT/INR/CBC) وإيقاف مسيلات الدم بمراجعة الطبيب', isActive: true },
      { id: 'rad-cpx-mrcp', code: 'CPX-03', nameAr: 'رنين مغناطيسي دقيق على القنوات المرارية أو شرايين المخ (MRCP / MRA)', tier: 'أشعة دقيقة ومستعصية وتداخلية', deviceId: 'dev-mri-15t', deviceNameAr: 'جهاز الرنين المغناطيسي 1.5 تسلا', priceEgp: 2950, durationMinutes: 45, requiresContrast: false, preparationAr: 'صيام 6 ساعات تام قبل الفحص', isActive: true },
    ],
    dialysisServices: [
      { id: 'dia-hd-1', nameAr: 'جلسة غسيل كلوي دموي قياسية (Hemodialysis)', unitId: 'dial-chair-1', unitNameAr: 'وحدة الغسيل — سرير 1', category: 'غسيل كلوي', priceEgp: 1100, durationMinutes: 240, notesAr: 'تشمل الفلتر والمحاليل والمتابعة التمريضية الكاملة خلال 4 ساعات', isActive: true },
      { id: 'dia-hdf-2', nameAr: 'جلسة غسيل كلوي عالي الكفاءة (Online HDF)', unitId: 'dial-chair-2', unitNameAr: 'وحدة الغسيل — سرير 2 (HDF)', category: 'غسيل كلوي', priceEgp: 1650, durationMinutes: 240, notesAr: 'تنقية فائقة للسموم المتوسطة مع متابعة العلامات الحيوية كل 15 دقيقة', isActive: true },
      { id: 'dia-er-3', nameAr: 'جلسة غسيل كلوي طارئة مع متابعة استشاري', unitId: 'dial-chair-3', unitNameAr: 'وحدة الغسيل — سرير الطوارئ', category: 'غسيل كلوي', priceEgp: 1950, durationMinutes: 180, notesAr: 'تجهيز فوري للحالات الحرجة مع إشراف استشاري كلى', isActive: true },
      { id: 'dia-cath-4', nameAr: 'تركيب أو رعاية قسطرة غسيل كلوي مؤقتة', unitId: 'care-proc-1', unitNameAr: 'غرفة الإجراءات المعقمة', category: 'رعاية متخصصة', priceEgp: 2400, durationMinutes: 60, notesAr: 'تشمل المستلزمات المعقمة والمضاد الحيوي الموضعي', isActive: true },
      { id: 'care-holter', nameAr: 'تركيب جهاز هولتر قلب 24 ساعة + تقرير استشاري', unitId: 'care-proc-2', unitNameAr: 'وحدة فسيولوجيا القلب', category: 'رعاية متخصصة', priceEgp: 950, durationMinutes: 30, notesAr: 'تسجيل مستمر لضربات القلب لمدة 24 ساعة', isActive: true },
      { id: 'care-iv', nameAr: 'جلسة رعاية متوسطة ومحاليل وريدية تحت إشراف طبي', unitId: 'care-proc-1', unitNameAr: 'غرفة الإجراءات المعقمة', category: 'رعاية متخصصة', priceEgp: 450, durationMinutes: 60, notesAr: 'قياس العلامات الحيوية وإعطاء المحاليل الوريدية المقررة', isActive: true },
    ],
    vetServices: [
      { id: 'vet-check', nameAr: 'كشف بيطري شامل وفحص سريري للحيوان الأليف', category: 'كشف بيطري', roomId: 'vet-room-1', roomNameAr: 'عيادة الكشف البيطري 1', priceEgp: 280, durationMinutes: 30, notesAr: 'فحص الحرارة والقلب والأسنان والأذن والجلد', isActive: true },
      { id: 'vet-vac', nameAr: 'تطعيم خماسي / ثماني / سعار معتمد مع جواز التطعيم', category: 'تطعيمات', roomId: 'vet-room-1', roomNameAr: 'عيادة الكشف البيطري 1', priceEgp: 450, durationMinutes: 20, notesAr: 'مصل مستورد محفوظ بسلسلة تبريد مع تسجيل الجرعة', isActive: true },
      { id: 'vet-us', nameAr: 'سونار بيطري للحمل والبطن أو أشعة رقمية للكسور', category: 'سونار وأشعة بيطرية', roomId: 'vet-rad-1', roomNameAr: 'غرفة السونار والأشعة البيطرية', priceEgp: 520, durationMinutes: 30, notesAr: 'تصوير فوري عالي الدقة مع تقرير بيطري', isActive: true },
      { id: 'vet-lab', nameAr: 'تحاليل بيطرية شاملة (CBC + كبد وكلى بيطري)', category: 'تحاليل بيطرية', roomId: 'vet-lab-1', roomNameAr: 'معمل التحاليل البيطرية', priceEgp: 600, durationMinutes: 20, notesAr: 'سحب عينة لطيف وظهور النتائج خلال 3 ساعات', isActive: true },
      { id: 'vet-surg', nameAr: 'جراحة تعقيم أو إزالة أورام وتنظيف جروح تحت تخدير آمن', category: 'جراحة وتعقيم', roomId: 'vet-or-1', roomNameAr: 'غرفة العمليات البيطرية', priceEgp: 2200, durationMinutes: 90, notesAr: 'تخدير غازي آمن مع متابعة الإفاقة', isActive: true },
      { id: 'vet-board', nameAr: 'إقامة وفندقة طبية بيطرية مع إشراف بيطري (باليوم)', category: 'فندقة ورعاية', roomId: 'vet-ward-1', roomNameAr: 'جناح الرعاية والإقامة البيطرية', priceEgp: 350, durationMinutes: 60, notesAr: 'غرفة مكيفة ومعقمة مع وجبات طبية مخصصة', isActive: true },
    ],
    users: [
      { id: 'usr-owner', fullName: 'المهندس/ مالك المنظومة (Owner)', email: 'owner@medicalplus.eg', phone: '01022334455', role: 'owner', password: 'Owner@MP2026!', isActive: true, createdAt: nowIso },
      { id: 'usr-admin', fullName: 'د. إدارة المستشفى (Facility Admin)', email: 'admin@medicalplus.eg', phone: '01033445566', role: 'admin', password: 'Admin@MP2026!', isActive: true, createdAt: nowIso },
      { id: 'usr-staff', fullName: 'أ. ياسمين — الاستقبال والمحاسبة', email: 'reception@medicalplus.eg', phone: '01144556688', role: 'staff', password: 'Staff@MP2026!', isActive: true, createdAt: nowIso },
      { id: 'usr-patient', fullName: 'أحمد محمود حسن (مريض تجريبي)', email: 'patient@medicalplus.eg', phone: '01255667788', role: 'patient', password: 'Patient@MP2026!', isActive: true, createdAt: nowIso },
    ],
    bookings: [
      {
        id: 'bk-seed-1',
        referenceCode: 'MPP-20261216-1001',
        userId: 'usr-patient',
        patientName: 'أحمد محمود حسن',
        patientPhone: '01255667788',
        petInfo: '',
        branchId: 'br-maadi',
        subtotalEgp: 630,
        discountEgp: 0,
        totalEgp: 630,
        status: 'confirmed',
        notes: 'حجز كشف باطنة مع صورة دم كاملة',
        createdAt: nowIso,
        items: [
          {
            id: 'bki-seed-1a',
            bookingId: 'bk-seed-1',
            category: 'clinic',
            serviceId: 'doc-1',
            serviceName: 'كشف: أ.د. طارق عبد الرحمن (الباطنة)',
            resourceKey: 'doctor:doc-1',
            resourceLabel: 'أ.د. طارق عبد الرحمن',
            branchId: 'br-maadi',
            appointmentDate: tomorrow,
            startTime: '14:00',
            endTime: '14:20',
            startMinutes: 840,
            endMinutes: 860,
            durationMinutes: 20,
            priceEgp: 450,
            visitType: 'consultation',
            notes: 'كشف أول مرة',
          },
          {
            id: 'bki-seed-1b',
            bookingId: 'bk-seed-1',
            category: 'lab',
            serviceId: 'lab-cbc',
            serviceName: 'صورة دم كاملة (CBC)',
            resourceKey: 'lab_station:br-maadi',
            resourceLabel: 'محطة سحب العينات — المعادي',
            branchId: 'br-maadi',
            appointmentDate: tomorrow,
            startTime: '13:30',
            endTime: '13:45',
            startMinutes: 810,
            endMinutes: 825,
            durationMinutes: 15,
            priceEgp: 180,
            visitType: 'procedure',
            notes: '',
          },
        ],
      },
      {
        id: 'bk-seed-2',
        referenceCode: 'MPP-20261216-1002',
        userId: null,
        patientName: 'منى عبد الحميد سعيد',
        patientPhone: '01099112233',
        petInfo: '',
        branchId: 'br-maadi',
        subtotalEgp: 1950,
        discountEgp: 0,
        totalEgp: 1950,
        status: 'pending',
        notes: 'رنين مغناطيسي على المخ',
        createdAt: nowIso,
        items: [
          {
            id: 'bki-seed-2a',
            bookingId: 'bk-seed-2',
            category: 'radiology',
            serviceId: 'rad-mri-brain',
            serviceName: 'رنين مغناطيسي على المخ (MRI Brain)',
            resourceKey: 'radiology_device:dev-mri-15t',
            resourceLabel: 'جهاز الرنين المغناطيسي 1.5 تسلا',
            branchId: 'br-maadi',
            appointmentDate: dayAfter,
            startTime: '16:00',
            endTime: '16:35',
            startMinutes: 960,
            endMinutes: 995,
            durationMinutes: 35,
            priceEgp: 1950,
            visitType: 'procedure',
            notes: 'تأكد من خلو المريض من المعادن',
          },
        ],
      },
    ],
  };
}
