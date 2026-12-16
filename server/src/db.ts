import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { hashPassword } from './security.js';
import { getCairoFutureDate } from './time.js';
import type { BundlePresetId, FeatureFlagsMap, FeatureKey } from './types.js';

export const ALL_FEATURE_KEYS: FeatureKey[] = [
  'human_medicine',
  'veterinary_clinic',
  'hospital_wing',
  'clinics_consultations',
  'multi_doctor',
  'nursing_staff',
  'pharmacy_division',
  'security_gates',
  'staff_hr',
  'medical_lab',
  'radiology_imaging',
  'dialysis_specialized',
  'multi_branch',
  'reports_a4_print',
  'accounts_auth',
];

export const BUNDLE_PRESETS: Record<
  BundlePresetId,
  { nameAr: string; descriptionAr: string; flags: FeatureFlagsMap }
> = {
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

export function initDatabase(dbPath: string): DatabaseSync {
  const dir = path.dirname(dbPath);
  fs.mkdirSync(dir, { recursive: true });

  const db = new DatabaseSync(dbPath);
  db.exec('PRAGMA journal_mode = WAL;');
  db.exec('PRAGMA foreign_keys = ON;');

  db.exec(`
    CREATE TABLE IF NOT EXISTS facility_config (
      id TEXT PRIMARY KEY,
      name_ar TEXT NOT NULL,
      name_en TEXT NOT NULL,
      facility_type TEXT NOT NULL,
      tagline_ar TEXT NOT NULL,
      logo_text TEXT NOT NULL,
      address TEXT NOT NULL,
      phone TEXT NOT NULL,
      whatsapp TEXT NOT NULL,
      working_hours TEXT NOT NULL,
      currency TEXT NOT NULL DEFAULT 'EGP',
      default_mode TEXT NOT NULL DEFAULT 'both'
    );

    CREATE TABLE IF NOT EXISTS feature_flags (
      feature_key TEXT PRIMARY KEY,
      enabled INTEGER NOT NULL DEFAULT 1,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS branches (
      id TEXT PRIMARY KEY,
      name_ar TEXT NOT NULL,
      name_en TEXT NOT NULL,
      governorate TEXT NOT NULL,
      address TEXT NOT NULL,
      phone TEXT NOT NULL,
      whatsapp TEXT NOT NULL,
      working_hours TEXT NOT NULL,
      is_active INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS specialties (
      id TEXT PRIMARY KEY,
      name_ar TEXT NOT NULL,
      name_en TEXT NOT NULL,
      sector TEXT NOT NULL DEFAULT 'human',
      icon_name TEXT NOT NULL DEFAULT 'Stethoscope',
      description_ar TEXT NOT NULL DEFAULT '',
      is_active INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS doctors (
      id TEXT PRIMARY KEY,
      name_ar TEXT NOT NULL,
      title_ar TEXT NOT NULL,
      rank_ar TEXT NOT NULL DEFAULT 'استشاري',
      specialty_id TEXT NOT NULL,
      branch_id TEXT NOT NULL,
      sector TEXT NOT NULL DEFAULT 'human',
      consultation_price REAL NOT NULL,
      followup_price REAL NOT NULL,
      slot_duration_minutes INTEGER NOT NULL DEFAULT 20,
      work_start TEXT NOT NULL DEFAULT '10:00',
      work_end TEXT NOT NULL DEFAULT '22:00',
      work_days TEXT NOT NULL DEFAULT 'السبت - الخميس',
      bio_ar TEXT NOT NULL DEFAULT '',
      is_active INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS nursing_staff (
      id TEXT PRIMARY KEY,
      name_ar TEXT NOT NULL,
      role_title TEXT NOT NULL,
      department_name TEXT NOT NULL,
      branch_id TEXT NOT NULL,
      phone TEXT NOT NULL,
      shift_hours TEXT NOT NULL,
      is_active INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS hospital_services (
      id TEXT PRIMARY KEY,
      name_ar TEXT NOT NULL,
      wing_category TEXT NOT NULL,
      unit_id TEXT NOT NULL,
      unit_name_ar TEXT NOT NULL,
      price_egp REAL NOT NULL,
      duration_minutes INTEGER NOT NULL DEFAULT 60,
      notes_ar TEXT NOT NULL DEFAULT '',
      is_active INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS pharmacy_items (
      id TEXT PRIMARY KEY,
      code TEXT NOT NULL,
      name_ar TEXT NOT NULL,
      category TEXT NOT NULL,
      stock_qty INTEGER NOT NULL DEFAULT 0,
      price_egp REAL NOT NULL,
      requires_prescription INTEGER NOT NULL DEFAULT 0,
      expiry_date TEXT NOT NULL DEFAULT '',
      notes_ar TEXT NOT NULL DEFAULT '',
      is_active INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS staff_members (
      id TEXT PRIMARY KEY,
      full_name TEXT NOT NULL,
      national_id TEXT NOT NULL,
      job_title TEXT NOT NULL,
      division TEXT NOT NULL,
      department_or_gate TEXT NOT NULL,
      branch_id TEXT NOT NULL,
      phone TEXT NOT NULL,
      shift_hours TEXT NOT NULL,
      is_active INTEGER NOT NULL DEFAULT 1,
      login_email TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS security_gate_logs (
      id TEXT PRIMARY KEY,
      gate_name TEXT NOT NULL,
      guard_name TEXT NOT NULL,
      visitor_or_plate TEXT NOT NULL,
      log_type TEXT NOT NULL,
      notes TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS lab_tests (
      id TEXT PRIMARY KEY,
      code TEXT NOT NULL,
      name_ar TEXT NOT NULL,
      category TEXT NOT NULL,
      price_egp REAL NOT NULL,
      duration_minutes INTEGER NOT NULL DEFAULT 15,
      sample_type TEXT NOT NULL,
      preparation_ar TEXT NOT NULL,
      turnaround_hours INTEGER NOT NULL DEFAULT 4,
      is_package INTEGER NOT NULL DEFAULT 0,
      is_active INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS radiology_exams (
      id TEXT PRIMARY KEY,
      code TEXT NOT NULL,
      name_ar TEXT NOT NULL,
      tier TEXT NOT NULL,
      device_id TEXT NOT NULL,
      device_name_ar TEXT NOT NULL,
      price_egp REAL NOT NULL,
      duration_minutes INTEGER NOT NULL DEFAULT 20,
      requires_contrast INTEGER NOT NULL DEFAULT 0,
      preparation_ar TEXT NOT NULL,
      is_active INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS dialysis_services (
      id TEXT PRIMARY KEY,
      name_ar TEXT NOT NULL,
      unit_id TEXT NOT NULL,
      unit_name_ar TEXT NOT NULL,
      category TEXT NOT NULL,
      price_egp REAL NOT NULL,
      duration_minutes INTEGER NOT NULL DEFAULT 240,
      notes_ar TEXT NOT NULL,
      is_active INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS vet_services (
      id TEXT PRIMARY KEY,
      name_ar TEXT NOT NULL,
      category TEXT NOT NULL,
      room_id TEXT NOT NULL,
      room_name_ar TEXT NOT NULL,
      price_egp REAL NOT NULL,
      duration_minutes INTEGER NOT NULL DEFAULT 30,
      notes_ar TEXT NOT NULL,
      is_active INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      phone TEXT NOT NULL,
      role TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS bookings (
      id TEXT PRIMARY KEY,
      reference_code TEXT NOT NULL UNIQUE,
      user_id TEXT,
      patient_name TEXT NOT NULL,
      patient_phone TEXT NOT NULL,
      pet_info TEXT NOT NULL DEFAULT '',
      branch_id TEXT NOT NULL,
      subtotal_egp REAL NOT NULL,
      discount_egp REAL NOT NULL DEFAULT 0,
      total_egp REAL NOT NULL,
      status TEXT NOT NULL DEFAULT 'confirmed',
      notes TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS booking_items (
      id TEXT PRIMARY KEY,
      booking_id TEXT NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
      category TEXT NOT NULL,
      service_id TEXT NOT NULL,
      service_name TEXT NOT NULL,
      resource_key TEXT NOT NULL,
      resource_label TEXT NOT NULL,
      branch_id TEXT NOT NULL,
      appointment_date TEXT NOT NULL,
      start_time TEXT NOT NULL,
      end_time TEXT NOT NULL,
      start_minutes INTEGER NOT NULL,
      end_minutes INTEGER NOT NULL,
      duration_minutes INTEGER NOT NULL,
      price_egp REAL NOT NULL,
      visit_type TEXT NOT NULL DEFAULT 'procedure',
      notes TEXT NOT NULL DEFAULT ''
    );

    CREATE INDEX IF NOT EXISTS idx_booking_items_slot
      ON booking_items(resource_key, appointment_date, start_minutes, end_minutes);

    CREATE TABLE IF NOT EXISTS audit_logs (
      id TEXT PRIMARY KEY,
      actor_email TEXT NOT NULL,
      action TEXT NOT NULL,
      details TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
  `);

  // Safe migration for older DBs missing rank_ar on doctors
  const docCols = db.prepare('PRAGMA table_info(doctors)').all() as Array<{ name: string }>;
  if (!docCols.some((c) => c.name === 'rank_ar')) {
    db.exec("ALTER TABLE doctors ADD COLUMN rank_ar TEXT NOT NULL DEFAULT 'استشاري';");
  }

  seedInitialData(db);
  return db;
}

function seedInitialData(db: DatabaseSync): void {
  const nowIso = new Date().toISOString();

  // Always ensure all 15 feature flags exist
  const ensureFlag = db.prepare(
    'INSERT OR IGNORE INTO feature_flags (feature_key, enabled, updated_at) VALUES (?, ?, ?)'
  );
  for (const key of ALL_FEATURE_KEYS) {
    ensureFlag.run(key, 1, nowIso);
  }

  const existingFacility = db.prepare('SELECT id FROM facility_config LIMIT 1').get();
  if (!existingFacility) {
    db.prepare(`
      INSERT INTO facility_config (
        id, name_ar, name_en, facility_type, tagline_ar, logo_text,
        address, phone, whatsapp, working_hours, currency, default_mode
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      'main',
      'ميديكال بلس برو — MedicalPlus Pro',
      'MedicalPlus Pro Integrated Healthcare',
      'integrated_hospital',
      'المنظومة الطبية والبيطرية المتكاملة — مستشفى، عيادات، صيدلية، أمن، معامل، أشعة، غسيل كلوي',
      'MP+',
      '142 شارع 9 الرئيسي، المعادي — القاهرة، جمهورية مصر العربية',
      '01022334455',
      '01022334455',
      'يومياً من 09:00 صباحاً حتى 11:00 مساءً (الطوارئ 24 ساعة)',
      'EGP',
      'both'
    );

    const insertBranch = db.prepare(`
      INSERT INTO branches (id, name_ar, name_en, governorate, address, phone, whatsapp, working_hours, is_active)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)
    `);
    insertBranch.run('br-maadi', 'الفرع الرئيسي — المعادي', 'Maadi Main Medical Complex', 'القاهرة', '142 شارع 9، المعادي، القاهرة', '01022334455', '01022334455', '09:00 - 23:00');
    insertBranch.run('br-nasr', 'فرع مدينة نصر التخصصي', 'Nasr City Specialty Center', 'القاهرة', '38 شارع عباس العقاد، مدينة نصر، القاهرة', '01144556677', '01144556677', '10:00 - 22:00');

    const specialtiesSeed: Array<[string, string, string, 'human' | 'vet', string, string]> = [
      ['spec-internal', 'الباطنة', 'Internal Medicine', 'human', 'Stethoscope', 'تشخيص ومتابعة أمراض الباطنة المزمنة والحادة'],
      ['spec-surgery', 'الجراحة العامة', 'General Surgery', 'human', 'Scissors', 'جراحات عامة ومناظير واستشارات ما قبل وبعد العمليات'],
      ['spec-derma', 'الجلدية والتناسلية', 'Dermatology', 'human', 'Sparkles', 'علاج الأمراض الجلدية والتجميل والليزر الطبي'],
      ['spec-dental', 'طب وجراحة الأسنان', 'Dentistry', 'human', 'Smile', 'علاج الجذور، التركيبات، زراعة وتجميل الأسنان'],
      ['spec-urology', 'الكلى والمسالك البولية', 'Nephrology & Urology', 'human', 'Droplets', 'أمراض الكلى والمسالك البولية وتفتيت الحصوات'],
      ['spec-hepatology', 'الكبد والجهاز الهضمي', 'Hepatology & GI', 'human', 'Activity', 'مناظير الجهاز الهضمي وعلاج أمراض الكبد والقولون'],
      ['spec-dialysis', 'الغسيل الكلوي', 'Renal Dialysis', 'human', 'HeartPulse', 'جلسات الاستصفاء الدموي ووحدات HDF عالية الكفاءة'],
      ['spec-obgyn', 'النساء والتوليد', 'OB-GYN', 'human', 'Baby', 'متابعة الحمل، السونار رباعي الأبعاد، وأمراض النساء'],
      ['spec-pediatrics', 'الأطفال وحديثي الولادة', 'Pediatrics', 'human', 'HeartHandshake', 'متابعة النمو، التطعيمات، ورعاية حديثي الولادة'],
      ['spec-ortho', 'العظام والمفاصل', 'Orthopedics', 'human', 'Bone', 'علاج الكسور، خشونة المفاصل، وإصابات الملاعب'],
      ['spec-cardio', 'القلب والأوعية الدموية', 'Cardiology', 'human', 'Heart', 'رسم القلب، الإيكو، ومتابعة ضغط الدم والشرايين'],
      ['spec-neuro', 'المخ والأعصاب', 'Neurology', 'human', 'Brain', 'علاج الصداع المزمن، الصرع، وأمراض الأعصاب الطرفية'],
      ['spec-ophtha', 'الرمد', 'Ophthalmology', 'human', 'Eye', 'فحص قاع العين، قياس النظر، وجراحات المياه البيضاء'],
      ['spec-ent', 'الأنف والأذن والحنجرة', 'ENT', 'human', 'Ear', 'مناظير الأنف والأذن وعلاج التهابات الجيوب الأنفية'],
      ['spec-er', 'الطوارئ', 'Emergency Medicine', 'human', 'Siren', 'استقبال الحالات الحرجة والطوارئ الطبية على مدار الساعة'],
      ['spec-vet', 'العيادة البيطرية', 'Veterinary Clinic', 'vet', 'PawPrint', 'رعاية طبية وجراحية وتحصينات متكاملة للحيوانات الأليفة'],
    ];
    const insertSpec = db.prepare(`
      INSERT INTO specialties (id, name_ar, name_en, sector, icon_name, description_ar, is_active)
      VALUES (?, ?, ?, ?, ?, ?, 1)
    `);
    for (const s of specialtiesSeed) insertSpec.run(...s);
  }

  // Ensure owner & admin users exist
  const insertUser = db.prepare(`
    INSERT OR IGNORE INTO users (id, full_name, email, phone, role, password_hash, is_active, created_at)
    VALUES (?, ?, ?, ?, ?, ?, 1, ?)
  `);
  insertUser.run('usr-owner', 'المهندس/ مالك المنظومة (Owner)', 'owner@medicalplus.eg', '01022334455', 'owner', hashPassword('Owner@MP2026!'), nowIso);
  insertUser.run('usr-admin', 'د. إدارة المستشفى (Facility Admin)', 'admin@medicalplus.eg', '01033445566', 'admin', hashPassword('Admin@MP2026!'), nowIso);

  const hasDoctors = (db.prepare('SELECT COUNT(*) as c FROM doctors').get() as { c: number }).c > 0;
  const hasHospital = (db.prepare('SELECT COUNT(*) as c FROM hospital_services').get() as { c: number }).c > 0;
  if (!hasDoctors && !hasHospital) {
    seedOperationalDemoRecords(db);
  }
}

export function seedOperationalDemoRecords(db: DatabaseSync): void {
  const nowIso = new Date().toISOString();

  const insertUser = db.prepare(`
    INSERT OR IGNORE INTO users (id, full_name, email, phone, role, password_hash, is_active, created_at)
    VALUES (?, ?, ?, ?, ?, ?, 1, ?)
  `);
  insertUser.run('usr-staff', 'أ. ياسمين — الاستقبال والمحاسبة', 'reception@medicalplus.eg', '01144556688', 'staff', hashPassword('Staff@MP2026!'), nowIso);
  insertUser.run('usr-patient', 'أحمد محمود حسن (مريض تجريبي)', 'patient@medicalplus.eg', '01255667788', 'patient', hashPassword('Patient@MP2026!'), nowIso);

  const doctorsSeed: Array<
    [string, string, string, string, string, string, 'human' | 'vet', number, number, number, string, string, string, string]
  > = [
    ['doc-1', 'أ.د. طارق عبد الرحمن', 'استشاري أول الباطنة والسكر', 'استشاري أول', 'spec-internal', 'br-maadi', 'human', 450, 150, 20, '10:00', '22:00', 'السبت - الخميس', 'زميل الكلية الملكية للأطباء — خبرة 18 عاماً في أمراض الباطنة والغدد الصماء'],
    ['doc-2', 'د. سمر محمود الشريف', 'أخصائية الباطنة والمناعة', 'أخصائي', 'spec-internal', 'br-nasr', 'human', 350, 120, 20, '11:00', '21:00', 'الأحد - الخميس', 'متخصصة في أمراض المناعة واضطرابات التمثيل الغذائي'],
    ['doc-3', 'أ.د. خالد مصطفى المنشاوي', 'أستاذ الجراحة العامة والمناظير', 'أستاذ دكتور', 'spec-surgery', 'br-maadi', 'human', 500, 180, 20, '12:00', '22:00', 'السبت - الأربعاء', 'استشاري جراحات المناظير المتقدمة والغدة الدرقية'],
    ['doc-4', 'د. نيرة حسن الفقي', 'استشاري الجلدية والليزر', 'استشاري', 'spec-derma', 'br-maadi', 'human', 400, 140, 20, '11:00', '22:00', 'السبت - الخميس', 'خبرة في علاج الأمراض الجلدية التخصصية والعناية بالبشرة'],
    ['doc-5', 'د. كريم عادل زكي', 'استشاري طب وجراحة الأسنان', 'استشاري', 'spec-dental', 'br-maadi', 'human', 300, 100, 30, '10:00', '22:00', 'السبت - الخميس', 'زراعة الأسنان الفورية وتقويم وتركيبات الزيركون'],
    ['doc-6', 'أ.د. هشام فؤاد نصار', 'رئيس قسم الكلى والغسيل الكلوي', 'رئيس قسم', 'spec-urology', 'br-maadi', 'human', 480, 160, 20, '10:00', '21:00', 'السبت - الخميس', 'رئيس وحدة أمراض الكلى والاستصفاء الدموي'],
    ['doc-7', 'أ.د. مجدي إبراهيم سلامة', 'أستاذ الكبد والجهاز الهضمي', 'أستاذ دكتور', 'spec-hepatology', 'br-nasr', 'human', 500, 180, 20, '12:00', '22:00', 'السبت - الأربعاء', 'مناظير المعدة والقولون وعلاج أمراض الكبد الفيروسية والدهنية'],
    ['doc-8', 'د. رانيا صلاح الدين', 'استشاري النساء والتوليد', 'استشاري', 'spec-obgyn', 'br-maadi', 'human', 420, 150, 20, '11:00', '22:00', 'السبت - الخميس', 'متابعة الحمل عالي الخطورة والولادة الآمنة'],
    ['doc-9', 'د. شريف محمد عزمي', 'أستاذ مساعد طب الأطفال', 'أستاذ مساعد', 'spec-pediatrics', 'br-nasr', 'human', 350, 120, 20, '10:00', '22:00', 'السبت - الخميس', 'رعاية المبتسرين وحساسية الصدر والتغذية العلاجية للأطفال'],
    ['doc-10', 'أ.د. وائل حسني الدسوقي', 'استشاري أول جراحة العظام والمفاصل', 'استشاري أول', 'spec-ortho', 'br-maadi', 'human', 450, 150, 20, '12:00', '22:00', 'السبت - الخميس', 'جراحات المناظير وتغيير المفاصل وإصابات الملاعب'],
    ['doc-11', 'أ.د. أيمن رشدي الجندي', 'رئيس قسم القلب والأوعية الدموية', 'رئيس قسم', 'spec-cardio', 'br-maadi', 'human', 550, 200, 25, '11:00', '22:00', 'السبت - الأربعاء', 'قسطرة القلب التشخيصية والإيكو ومتابعة قصور الشرايين'],
    ['doc-12', 'د. عمرو نبيل فكري', 'استشاري المخ والأعصاب', 'استشاري', 'spec-neuro', 'br-nasr', 'human', 480, 160, 25, '13:00', '22:00', 'الأحد - الخميس', 'تخطيط المخ الكهربائي وعلاج السكتات الدماغية والصداع'],
    ['doc-13', 'د. مريم جرجس حنا', 'أخصائية طب وجراحة العيون (الرمد)', 'أخصائي', 'spec-ophtha', 'br-maadi', 'human', 380, 130, 20, '10:00', '21:00', 'السبت - الخميس', 'فحص الشبكية والليزك وجراحات المياه البيضاء'],
    ['doc-14', 'د. باسم أحمد الشاذلي', 'استشاري بيطري وجراحة أليفة', 'استشاري بيطري', 'spec-vet', 'br-maadi', 'vet', 280, 100, 30, '10:00', '22:00', 'السبت - الخميس', 'الطب الباطني والجراحي للقطط والكلاب والحيوانات الأليفة'],
  ];
  const insertDoc = db.prepare(`
    INSERT OR IGNORE INTO doctors (
      id, name_ar, title_ar, rank_ar, specialty_id, branch_id, sector,
      consultation_price, followup_price, slot_duration_minutes,
      work_start, work_end, work_days, bio_ar, is_active
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
  `);
  for (const d of doctorsSeed) insertDoc.run(...d);

  const nursingSeed: Array<[string, string, string, string, string, string, string]> = [
    ['nur-1', 'أ. فاطمة السيد حسن', 'تمريض عيادات', 'العيادات الخارجية', 'br-maadi', '01011223344', 'صباحي 09:00 - 17:00'],
    ['nur-2', 'أ. منى عبد العزيز علي', 'سحب عينات معمل', 'معمل التحاليل الطبية', 'br-maadi', '01122334455', 'صباحي 08:00 - 16:00'],
    ['nur-3', 'م. إسلام حسام الدين', 'فني أشعة', 'قسم الأشعة المقطعية والرنين', 'br-maadi', '01233445566', 'مسائي 14:00 - 22:00'],
    ['nur-4', 'أ. سارة محمود لطفي', 'تمريض غسيل كلوي', 'وحدة الغسيل الكلوي', 'br-maadi', '01544556677', 'صباحي 08:00 - 16:00'],
    ['nur-5', 'أ. أحمد رمضان عبد الله', 'تمريض عمليات', 'جناح العمليات والطوارئ', 'br-maadi', '01099887766', 'شفت ليلي 18:00 - 02:00'],
    ['nur-6', 'أ. يارا مصطفى كمال', 'سحب عينات معمل', 'معمل فرع مدينة نصر', 'br-nasr', '01155667788', 'صباحي 09:00 - 17:00'],
    ['nur-7', 'م. يوسف طارق فتحي', 'فني أشعة', 'وحدة الأشعة العادية والبانوراما', 'br-nasr', '01266778899', 'مسائي 13:00 - 21:00'],
    ['nur-8', 'أ. هبة الله جمال', 'تمريض عيادات', 'العيادة البيطرية والتجهيز', 'br-maadi', '01033445599', 'صباحي 10:00 - 18:00'],
  ];
  const insertNurse = db.prepare(`
    INSERT OR IGNORE INTO nursing_staff (id, name_ar, role_title, department_name, branch_id, phone, shift_hours, is_active)
    VALUES (?, ?, ?, ?, ?, ?, ?, 1)
  `);
  for (const n of nursingSeed) insertNurse.run(...n);

  const hospitalSeed: Array<[string, string, string, string, string, number, number, string]> = [
    ['hosp-ward-1', 'إقامة داخلية (غرفة فندقية مفردة — يوم)', 'الأقسام الداخلية', 'hosp-room-101', 'القسم الداخلي — غرفة 101', 1800, 60, 'تشمل الرعاية التمريضية والوجبات الطبية ومتابعة الطبيب المقيم'],
    ['hosp-vip-1', 'جناح فندقي VIP متكامل (يوم)', 'الأقسام الداخلية', 'hosp-vip-201', 'الجناح الفندقي 201', 3500, 60, 'غرفة فندقية بمرافق + متابعة تمريضية مخصصة على مدار الساعة'],
    ['hosp-er-1', 'استقبال طوارئ وإسعاف أولي وملاحظة (4 ساعات)', 'الطوارئ', 'hosp-er-bay1', 'وحدة الطوارئ السريعة', 650, 60, 'تقييم فوري، تخطيط قلب، محاليل وملاحظة طوارئ'],
    ['hosp-or-1', 'حجز غرفة عمليات كبرى مجهزة (ساعة واحدة)', 'العمليات', 'hosp-or-1', 'جناح العمليات الرئيسي OR-1', 6500, 90, 'تجهيز تعقيم كامل وأجهزة تخدير وإفاقة متكاملة'],
    ['hosp-icu-1', 'حجز سرير رعاية مركزة (ICU — 24 ساعة)', 'الرعاية المركزة', 'hosp-icu-1', 'وحدة الرعاية المركزة ICU-1', 4200, 120, 'مراقبة علامات حيوية، تنفس صناعي عند الحاجة، ورعاية أطباء الرعاية'],
    ['hosp-nicu-1', 'حضانة حديثي الولادة ومبتسرين (NICU — يوم)', 'الوحدات المتخصصة', 'hosp-nicu-1', 'وحدة المبتسرين NICU', 2900, 120, 'حضانة متكاملة مع متابعة استشاري الأطفال وحديثي الولادة'],
  ];
  const insertHosp = db.prepare(`
    INSERT OR IGNORE INTO hospital_services (id, name_ar, wing_category, unit_id, unit_name_ar, price_egp, duration_minutes, notes_ar, is_active)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)
  `);
  for (const h of hospitalSeed) insertHosp.run(...h);

  const pharmSeed: Array<[string, string, string, string, number, number, number, string, string]> = [
    ['ph-1', 'MED-101', 'أوجمنتين 1 جم أقراص (Augmentin 1g - 14 Tab)', 'أدوية', 85, 195, 1, '2027-08-01', 'مضاد حيوي واسع المجال — يُصرف بروشتة'],
    ['ph-2', 'MED-102', 'بانادول إكسترا (Panadol Extra - 24 Tab)', 'أدوية', 140, 68, 0, '2028-02-01', 'مسكن وخافض حرارة'],
    ['ph-3', 'MED-103', 'كونكور 5 مجم (Concor 5mg - 30 Tab)', 'أدوية', 64, 115, 1, '2027-11-01', 'لتنظيم ضغط الدم وضربات القلب'],
    ['ph-4', 'MED-104', 'جلوكوفاج 1000 مجم XR (Glucophage XR)', 'أدوية', 90, 130, 1, '2027-09-15', 'منظم سكر الدم'],
    ['ph-5', 'SUP-201', 'جهاز قياس سكر الدم بالدمج مع 50 شريط', 'مستلزمات طبية', 28, 780, 0, '2028-12-01', 'ضمان 3 سنوات'],
    ['ph-6', 'SUP-202', 'جهاز نيبولايزر استنشاق للأطفال والكبار', 'مستلزمات طبية', 19, 950, 0, '2029-01-01', 'شامل الماسك والأنبوب'],
    ['ph-7', 'INF-301', 'محلول ملحي وريدي معقم 500 مل + جهاز وريد', 'محاليل وحقن', 120, 55, 1, '2027-06-01', 'استخدام وريدي بالمستشفى أو العيادة'],
    ['ph-8', 'ER-401', 'حقيبة إسعافات أولية متكاملة (42 قطعة)', 'عناية وطوارئ', 35, 390, 0, '2028-05-01', 'شاش معقم، بيتادين، رباط ضاغط، لاصق طبي'],
  ];
  const insertPharm = db.prepare(`
    INSERT OR IGNORE INTO pharmacy_items (id, code, name_ar, category, stock_qty, price_egp, requires_prescription, expiry_date, notes_ar, is_active)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
  `);
  for (const p of pharmSeed) insertPharm.run(...p);

  const staffSeed: Array<[string, string, string, string, string, string, string, string, string, string]> = [
    ['stf-1', 'د. عادل محمود الشربيني', '28104120102345', 'مدير مستشفى', 'admin', 'الإدارة العليا للمستشفى', 'br-maadi', '01011122233', 'صباحي 09:00 - 17:00', 'admin@medicalplus.eg'],
    ['stf-2', 'أ. فاطمة السيد حسن', '29306150104512', 'رئيس تمريض', 'nursing', 'العيادات الخارجية', 'br-maadi', '01011223344', 'صباحي 09:00 - 17:00', ''],
    ['stf-3', 'أ. منى عبد العزيز علي', '29508200105519', 'أخصائي تحاليل', 'lab', 'معمل التحاليل الطبية', 'br-maadi', '01122334455', 'صباحي 08:00 - 16:00', ''],
    ['stf-4', 'م. إسلام حسام الدين', '29111030106687', 'فني أشعة', 'radiology', 'قسم الأشعة المقطعية والرنين', 'br-maadi', '01233445566', 'مسائي 14:00 - 22:00', ''],
    ['stf-5', 'أ. سارة محمود لطفي', '29602140107731', 'ممرضة', 'nursing', 'وحدة الغسيل الكلوي', 'br-maadi', '01544556677', 'صباحي 08:00 - 16:00', ''],
    ['stf-6', 'أ. أحمد رمضان عبد الله', '29009250108844', 'ممرض', 'nursing', 'جناح العمليات والطوارئ', 'br-maadi', '01099887766', 'ليلي 18:00 - 02:00', ''],
    ['stf-7', 'د. نسمة خالد صبري', '29403180109922', 'صيدلي', 'pharmacy', 'الصيدلية الرئيسية — الدور الأرضي', 'br-maadi', '01077889911', 'صباحي 09:00 - 17:00', ''],
    ['stf-8', 'أ. رامي محسن توفيق', '29207090101165', 'مساعد صيدلي', 'pharmacy', 'صيدلية الطوارئ', 'br-maadi', '01188990022', 'مسائي 17:00 - 01:00', ''],
    ['stf-9', 'أ. ياسمين محمد عزت', '29705110103398', 'موظف استقبال', 'admin', 'الاستقبال الرئيسي والحجز', 'br-maadi', '01144556688', 'صباحي 09:00 - 17:00', 'reception@medicalplus.eg'],
    ['stf-10', 'أ. محمود فتحي البنا', '28812200102247', 'محاسب', 'admin', 'الحسابات والخزينة', 'br-maadi', '01222334488', 'صباحي 09:00 - 17:00', ''],
    ['stf-11', 'كابتن/ حسام عبد الجواد', '28501150104439', 'مسؤول بوابة', 'security', 'البوابة الرئيسية (بوابة 1)', 'br-maadi', '01066554433', 'نوبة أ 08:00 - 20:00', ''],
    ['stf-12', 'أ. علاء الدين ربيع', '29004040107718', 'فرد أمن', 'security', 'بوابة الطوارئ والإسعاف (بوابة 2)', 'br-maadi', '01555443322', 'نوبة ب 20:00 - 08:00', ''],
  ];
  const insertStaff = db.prepare(`
    INSERT OR IGNORE INTO staff_members (
      id, full_name, national_id, job_title, division, department_or_gate,
      branch_id, phone, shift_hours, is_active, login_email, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)
  `);
  for (const s of staffSeed) insertStaff.run(...s, nowIso);

  const secLogsSeed: Array<[string, string, string, string, string, string]> = [
    ['sec-1', 'البوابة الرئيسية (بوابة 1)', 'كابتن/ حسام عبد الجواد', 'زائر: م. سامح طارق (مراجعة إدارية)', 'دخول', 'تسجيل بطاقة الزائر وتسليم تصريح دخول'],
    ['sec-2', 'بوابة الطوارئ والإسعاف (بوابة 2)', 'أ. علاء الدين ربيع', 'سيارة إسعاف رقم (ط م ر 458)', 'دخول', 'وصول حالة طوارئ وتأمين مسار الطوارئ'],
    ['sec-3', 'بوابة العيادات الخارجية', 'كابتن/ حسام عبد الجواد', 'شحنة مستلزمات الصيدلية — شركة المتحدة', 'دخول', 'فحص إذن التوريد وتوجيهها لمخزن الصيدلية'],
    ['sec-4', 'البوابة الرئيسية (بوابة 1)', 'كابتن/ حسام عبد الجواد', 'مركبة (ق س ن 812)', 'خروج', 'انتهاء الزيارة ومغادرة الجراج'],
  ];
  const insertSec = db.prepare(`
    INSERT OR IGNORE INTO security_gate_logs (id, gate_name, guard_name, visitor_or_plate, log_type, notes, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  for (const lg of secLogsSeed) insertSec.run(...lg, nowIso);

  const labSeed: Array<[string, string, string, string, number, number, string, string, number, number]> = [
    ['lab-cbc', 'CBC-01', 'صورة دم كاملة (CBC)', 'تحاليل دم ووظائف', 180, 15, 'دم وريدي (EDTA)', 'لا يشترط الصيام', 3, 0],
    ['lab-lft', 'LFT-02', 'وظائف كبد كاملة (ALT/AST/Bilirubin/Albumin)', 'تحاليل دم ووظائف', 420, 15, 'دم وريدي (Serum)', 'يفضل صيام 6 ساعات', 4, 0],
    ['lab-kft', 'KFT-03', 'وظائف كلى كاملة (Urea/Creatinine/Uric Acid)', 'تحاليل دم ووظائف', 340, 15, 'دم وريدي (Serum)', 'لا يشترط الصيام', 4, 0],
    ['lab-lipid', 'LIP-04', 'ملف دهون كامل (Lipid Profile)', 'تحاليل دم ووظائف', 360, 15, 'دم وريدي', 'صيام 12 ساعة (ماء فقط مسموح)', 4, 0],
    ['lab-esr', 'CRP-05', 'دلالات التهاب (CRP & ESR)', 'تحاليل دم ووظائف', 260, 15, 'دم وريدي', 'لا يشترط الصيام', 3, 0],
    ['lab-hba1c', 'DIA-06', 'السكر التراكمي (HbA1c)', 'سكر وغدد', 280, 15, 'دم وريدي (EDTA)', 'لا يشترط الصيام', 3, 0],
    ['lab-fbs', 'DIA-07', 'سكر صائم وفاطر (FBS + 2hr PP)', 'سكر وغدد', 150, 20, 'دم وريدي', 'صيام 8 ساعات ثم عينة بعد الأكل بساعتين', 2, 0],
    ['lab-tsh', 'THY-08', 'وظائف الغدة الدرقية كاملة (TSH, FT3, FT4)', 'سكر وغدد', 540, 15, 'دم وريدي', 'لا يشترط الصيام', 5, 0],
    ['lab-vitd', 'VIT-09', 'فيتامين د الكلي (Vitamin D 25-OH)', 'هرمونات وفيتامينات', 650, 15, 'دم وريدي', 'لا يشترط الصيام', 6, 0],
    ['lab-vitb12', 'VIT-10', 'فيتامين B12 ومخزون الحديد (Ferritin)', 'هرمونات وفيتامينات', 620, 15, 'دم وريدي', 'يفضل صباحاً', 6, 0],
    ['lab-horm', 'HRM-11', 'باقة هرمونات شاملة (FSH, LH, Prolactin, Testosterone)', 'هرمونات وفيتامينات', 980, 20, 'دم وريدي', 'ثاني أو ثالث يوم الدورة للسيدات حسب توجيه الطبيب', 8, 0],
    ['lab-urine-cul', 'CUL-12', 'مزرعة بول وحساسية مضادات حيوية', 'مزارع وفيروسات', 290, 15, 'عينة بول منتصف التبول', 'كوب معقم وصباحاً قبل تناول المضاد الحيوي بـ48 ساعة', 48, 0],
    ['lab-blood-cul', 'CUL-13', 'مزرعة دم شاملة (Blood Culture)', 'مزارع وفيروسات', 490, 20, 'دم وريدي معقم', 'سحب قبل المضادات الحيوية', 72, 0],
    ['lab-viral', 'VIR-14', 'فحص فيروسات الدم (HCV, HBsAg, HIV)', 'مزارع وفيروسات', 680, 15, 'دم وريدي', 'لا يشترط الصيام', 6, 0],
    ['lab-pkg-comp', 'PKG-01', 'باقة الفحص الطبي الشامل (22 تحليل أساسي)', 'باقات التحاليل', 1450, 25, 'دم + بول', 'صيام 10-12 ساعة قبل الحضور', 8, 1],
    ['lab-pkg-marry', 'PKG-02', 'باقة فحوصات ما قبل الزواج المعتمدة', 'باقات التحاليل', 1100, 25, 'دم وريدي', 'لا يشترط الصيام — إحضار بطاقة الرقم القومي', 6, 1],
    ['lab-pkg-diab', 'PKG-03', 'باقة متابعة مريض السكري والضغط', 'باقات التحاليل', 890, 20, 'دم + بول', 'صيام 8 ساعات', 5, 1],
    ['lab-pkg-lk', 'PKG-04', 'باقة اطمئنان الكبد والكلى الشاملة', 'باقات التحاليل', 750, 20, 'دم وريدي', 'يفضل صيام 6 ساعات', 5, 1],
  ];
  const insertLab = db.prepare(`
    INSERT OR IGNORE INTO lab_tests (
      id, code, name_ar, category, price_egp, duration_minutes,
      sample_type, preparation_ar, turnaround_hours, is_package, is_active
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
  `);
  for (const l of labSeed) insertLab.run(...l);

  const radSeed: Array<[string, string, string, string, string, string, number, number, number, string]> = [
    ['rad-xr-chest', 'XR-01', 'أشعة عادية على الصدر (Chest X-Ray PA/Lat)', 'أشعة عادية X-Ray', 'dev-xray-1', 'جهاز الأشعة الرقمية DR-1', 250, 15, 0, 'خلع أي متعلقات معدنية بالصدر'],
    ['rad-xr-bone', 'XR-02', 'أشعة عادية على العظام والمفاصل أو الفقرات', 'أشعة عادية X-Ray', 'dev-xray-1', 'جهاز الأشعة الرقمية DR-1', 300, 15, 0, 'إحضار أي أشعة سابقة للمقارنة'],
    ['rad-xr-pano', 'XR-03', 'أشعة بانوراما الأسنان والفكين الرقمية', 'أشعة عادية X-Ray', 'dev-pano-1', 'جهاز بانوراما الأسنان 3D', 350, 15, 0, 'نزع النظارة والحلي المعدنية'],
    ['rad-us-abd', 'US-01', 'سونار على البطن والحوض', 'سونار ودوبلر وإيكو', 'dev-us-1', 'جهاز السونار والدوبلر الملون', 400, 20, 0, 'صيام 6 ساعات وشرب 4 أكواب ماء قبل الفحص بساعة'],
    ['rad-us-doppler', 'US-02', 'دوبلر ملون على أوردة وشرايين الأطراف أو الرقبة', 'سونار ودوبلر وإيكو', 'dev-us-1', 'جهاز السونار والدوبلر الملون', 550, 25, 0, 'لا يتطلب صياماً'],
    ['rad-us-echo', 'US-03', 'إيكو على القلب (موجات صوتية للقلب)', 'سونار ودوبلر وإيكو', 'dev-echo-1', 'جهاز إيكو القلب التخصصي', 700, 30, 0, 'ارتداء ملابس مريحة'],
    ['rad-ct-brain', 'CT-01', 'أشعة مقطعية على المخ بدون صبغة (CT Brain)', 'أشعة مقطعية CT', 'dev-ct-128', 'جهاز المقطعية 128 مقطع', 950, 20, 0, 'إزالة المعادن بمنطقة الرأس'],
    ['rad-ct-chest', 'CT-02', 'أشعة مقطعية عالية الدقة على الصدر (HRCT Chest)', 'أشعة مقطعية CT', 'dev-ct-128', 'جهاز المقطعية 128 مقطع', 1150, 20, 0, 'لا يتطلب صياماً'],
    ['rad-ct-abd-c', 'CT-03', 'أشعة مقطعية على البطن والحوض بالصبغة الوريدية والفموية', 'أشعة مقطعية CT', 'dev-ct-128', 'جهاز المقطعية 128 مقطع', 1850, 35, 1, 'صيام 6 ساعات + تحليل وظائف كلى حديث (Creatinine)'],
    ['rad-ct-coronary', 'CT-04', 'أشعة مقطعية بالصبغة على شرايين القلب التاجية', 'أشعة مقطعية CT', 'dev-ct-128', 'جهاز المقطعية 128 مقطع', 3200, 40, 1, 'صيام 6 ساعات + تحليل وظائف كلى + ضبط نبض القلب'],
    ['rad-mri-brain', 'MRI-01', 'رنين مغناطيسي على المخ (MRI Brain)', 'رنين مغناطيسي MRI', 'dev-mri-15t', 'جهاز الرنين المغناطيسي 1.5 تسلا', 1950, 35, 0, 'يُمنع وجود منظم ضربات قلب أو شظايا معدنية'],
    ['rad-mri-spine', 'MRI-02', 'رنين مغناطيسي على الفقرات العنقية أو القطنية', 'رنين مغناطيسي MRI', 'dev-mri-15t', 'جهاز الرنين المغناطيسي 1.5 تسلا', 2100, 35, 0, 'خلع جميع المعادن والبطاقات البنكية'],
    ['rad-mri-contrast', 'MRI-03', 'رنين مغناطيسي بالصبغة على المفاصل أو البطن', 'رنين مغناطيسي MRI', 'dev-mri-15t', 'جهاز الرنين المغناطيسي 1.5 تسلا', 2850, 45, 1, 'صيام 4 ساعات + تحليل كرياتينين حديث'],
    ['rad-cpx-pet', 'CPX-01', 'مسح ذري بوزيتروني مقطعي شامل (PET-CT Scan)', 'أشعة دقيقة ومستعصية وتداخلية', 'dev-pet-ct', 'وحدة الطب النووي و PET-CT', 7800, 90, 1, 'صيام تام 6-8 ساعات (ماء فقط) مع إحضار تقارير الأورام ووظائف الكلى'],
    ['rad-cpx-ir', 'CPX-02', 'أشعة تداخلية وأخذ عينة موجهة بالمقطعية/السونار', 'أشعة دقيقة ومستعصية وتداخلية', 'dev-ir-suite', 'جناح الأشعة التداخلية', 4500, 60, 1, 'صيام 8 ساعات + تحاليل سيولة الدم (PT/INR/CBC) وإيقاف مسيلات الدم بمراجعة الطبيب'],
    ['rad-cpx-mrcp', 'CPX-03', 'رنين مغناطيسي دقيق على القنوات المرارية أو شرايين المخ (MRCP / MRA)', 'أشعة دقيقة ومستعصية وتداخلية', 'dev-mri-15t', 'جهاز الرنين المغناطيسي 1.5 تسلا', 2950, 45, 0, 'صيام 6 ساعات تام قبل الفحص'],
  ];
  const insertRad = db.prepare(`
    INSERT OR IGNORE INTO radiology_exams (
      id, code, name_ar, tier, device_id, device_name_ar,
      price_egp, duration_minutes, requires_contrast, preparation_ar, is_active
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
  `);
  for (const r of radSeed) insertRad.run(...r);

  const dialysisSeed: Array<[string, string, string, string, string, number, number, string]> = [
    ['dia-hd-1', 'جلسة غسيل كلوي دموي قياسية (Hemodialysis)', 'dial-chair-1', 'وحدة الغسيل — سرير 1', 'غسيل كلوي', 1100, 240, 'تشمل الفلتر والمحاليل والمتابعة التمريضية الكاملة خلال 4 ساعات'],
    ['dia-hdf-2', 'جلسة غسيل كلوي عالي الكفاءة (Online HDF)', 'dial-chair-2', 'وحدة الغسيل — سرير 2 (HDF)', 'غسيل كلوي', 1650, 240, 'تنقية فائقة للسموم المتوسطة مع متابعة العلامات الحيوية كل 15 دقيقة'],
    ['dia-er-3', 'جلسة غسيل كلوي طارئة مع متابعة استشاري', 'dial-chair-3', 'وحدة الغسيل — سرير الطوارئ', 'غسيل كلوي', 1950, 180, 'تجهيز فوري للحالات الحرجة مع إشراف استشاري كلى'],
    ['dia-cath-4', 'تركيب أو رعاية قسطرة غسيل كلوي مؤقتة', 'care-proc-1', 'غرفة الإجراءات المعقمة', 'رعاية متخصصة', 2400, 60, 'تشمل المستلزمات المعقمة والمضاد الحيوي الموضعي'],
    ['care-holter', 'تركيب جهاز هولتر قلب 24 ساعة + تقرير استشاري', 'care-proc-2', 'وحدة فسيولوجيا القلب', 'رعاية متخصصة', 950, 30, 'تسجيل مستمر لضربات القلب لمدة 24 ساعة'],
    ['care-iv', 'جلسة رعاية متوسطة ومحاليل وريدية تحت إشراف طبي', 'care-proc-1', 'غرفة الإجراءات المعقمة', 'رعاية متخصصة', 450, 60, 'قياس العلامات الحيوية وإعطاء المحاليل الوريدية المقررة'],
  ];
  const insertDia = db.prepare(`
    INSERT OR IGNORE INTO dialysis_services (
      id, name_ar, unit_id, unit_name_ar, category, price_egp, duration_minutes, notes_ar, is_active
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)
  `);
  for (const d of dialysisSeed) insertDia.run(...d);

  const vetSeed: Array<[string, string, string, string, string, number, number, string]> = [
    ['vet-check', 'كشف بيطري شامل وفحص سريري للحيوان الأليف', 'كشف بيطري', 'vet-room-1', 'عيادة الكشف البيطري 1', 280, 30, 'فحص الحرارة والقلب والأسنان والأذن والجلد'],
    ['vet-vac', 'تطعيم خماسي / ثماني / سعار معتمد مع جواز التطعيم', 'تطعيمات', 'vet-room-1', 'عيادة الكشف البيطري 1', 450, 20, 'مصل مستورد محفوظ بسلسلة تبريد مع تسجيل الجرعة'],
    ['vet-us', 'سونار بيطري للحمل والبطن أو أشعة رقمية للكسور', 'سونار وأشعة بيطرية', 'vet-rad-1', 'غرفة السونار والأشعة البيطرية', 520, 30, 'تصوير فوري عالي الدقة مع تقرير بيطري'],
    ['vet-lab', 'تحاليل بيطرية شاملة (CBC + كبد وكلى بيطري)', 'تحاليل بيطرية', 'vet-lab-1', 'معمل التحاليل البيطرية', 600, 20, 'سحب عينة لطيف وظهور النتائج خلال 3 ساعات'],
    ['vet-surg', 'جراحة تعقيم أو إزالة أورام وتنظيف جروح تحت تخدير آمن', 'جراحة وتعقيم', 'vet-or-1', 'غرفة العمليات البيطرية', 2200, 90, 'تخدير غازي آمن مع متابعة الإفاقة'],
    ['vet-board', 'إقامة وفندقة طبية بيطرية مع إشراف بيطري (باليوم)', 'فندقة ورعاية', 'vet-ward-1', 'جناح الرعاية والإقامة البيطرية', 350, 60, 'غرفة مكيفة ومعقمة مع وجبات طبية مخصصة'],
  ];
  const insertVet = db.prepare(`
    INSERT OR IGNORE INTO vet_services (
      id, name_ar, category, room_id, room_name_ar, price_egp, duration_minutes, notes_ar, is_active
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)
  `);
  for (const v of vetSeed) insertVet.run(...v);

  const tomorrow = getCairoFutureDate(1);
  const dayAfter = getCairoFutureDate(2);

  db.prepare(`
    INSERT OR IGNORE INTO bookings (
      id, reference_code, user_id, patient_name, patient_phone, pet_info,
      branch_id, subtotal_egp, discount_egp, total_egp, status, notes, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    'bk-seed-1',
    'MPP-20261216-1001',
    'usr-patient',
    'أحمد محمود حسن',
    '01255667788',
    '',
    'br-maadi',
    630,
    0,
    630,
    'confirmed',
    'حجز كشف باطنة مع صورة دم كاملة',
    nowIso
  );
  db.prepare(`
    INSERT OR IGNORE INTO booking_items (
      id, booking_id, category, service_id, service_name, resource_key, resource_label,
      branch_id, appointment_date, start_time, end_time, start_minutes, end_minutes,
      duration_minutes, price_egp, visit_type, notes
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    'bki-seed-1a',
    'bk-seed-1',
    'clinic',
    'doc-1',
    'كشف: أ.د. طارق عبد الرحمن (الباطنة)',
    'doctor:doc-1',
    'أ.د. طارق عبد الرحمن',
    'br-maadi',
    tomorrow,
    '14:00',
    '14:20',
    840,
    860,
    20,
    450,
    'consultation',
    'كشف أول مرة'
  );
  db.prepare(`
    INSERT OR IGNORE INTO booking_items (
      id, booking_id, category, service_id, service_name, resource_key, resource_label,
      branch_id, appointment_date, start_time, end_time, start_minutes, end_minutes,
      duration_minutes, price_egp, visit_type, notes
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    'bki-seed-1b',
    'bk-seed-1',
    'lab',
    'lab-cbc',
    'صورة دم كاملة (CBC)',
    'lab_station:br-maadi',
    'محطة سحب العينات — المعادي',
    'br-maadi',
    tomorrow,
    '13:30',
    '13:45',
    810,
    825,
    15,
    180,
    'procedure',
    ''
  );

  db.prepare(`
    INSERT OR IGNORE INTO bookings (
      id, reference_code, user_id, patient_name, patient_phone, pet_info,
      branch_id, subtotal_egp, discount_egp, total_egp, status, notes, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    'bk-seed-2',
    'MPP-20261216-1002',
    null,
    'منى عبد الحميد سعيد',
    '01099112233',
    '',
    'br-maadi',
    1950,
    0,
    1950,
    'pending',
    'رنين مغناطيسي على المخ',
    nowIso
  );
  db.prepare(`
    INSERT OR IGNORE INTO booking_items (
      id, booking_id, category, service_id, service_name, resource_key, resource_label,
      branch_id, appointment_date, start_time, end_time, start_minutes, end_minutes,
      duration_minutes, price_egp, visit_type, notes
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    'bki-seed-2a',
    'bk-seed-2',
    'radiology',
    'rad-mri-brain',
    'رنين مغناطيسي على المخ (MRI Brain)',
    'radiology_device:dev-mri-15t',
    'جهاز الرنين المغناطيسي 1.5 تسلا',
    'br-maadi',
    dayAfter,
    '16:00',
    '16:35',
    960,
    995,
    35,
    1950,
    'procedure',
    'تأكد من خلو المريض من المعادن'
  );
}

export function wipeAllDemoData(db: DatabaseSync): void {
  db.exec('BEGIN IMMEDIATE;');
  try {
    db.exec(`
      DELETE FROM booking_items;
      DELETE FROM bookings;
      DELETE FROM doctors;
      DELETE FROM nursing_staff;
      DELETE FROM staff_members;
      DELETE FROM hospital_services;
      DELETE FROM pharmacy_items;
      DELETE FROM security_gate_logs;
      DELETE FROM lab_tests;
      DELETE FROM radiology_exams;
      DELETE FROM dialysis_services;
      DELETE FROM vet_services;
      DELETE FROM users WHERE role NOT IN ('owner', 'admin');
    `);
    db.exec('COMMIT;');
  } catch (err) {
    db.exec('ROLLBACK;');
    throw err;
  }
}

export function restoreAllDemoData(db: DatabaseSync): void {
  wipeAllDemoData(db);
  seedOperationalDemoRecords(db);
}

export function getFeatureFlagsMap(db: DatabaseSync): FeatureFlagsMap {
  const rows = db.prepare('SELECT feature_key, enabled FROM feature_flags').all() as Array<{
    feature_key: FeatureKey;
    enabled: number;
  }>;
  const map = {} as FeatureFlagsMap;
  for (const key of ALL_FEATURE_KEYS) map[key] = true;
  for (const row of rows) {
    map[row.feature_key] = row.enabled === 1;
  }
  return map;
}
