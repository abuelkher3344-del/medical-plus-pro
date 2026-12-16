import path from 'node:path';
import crypto from 'node:crypto';
import dotenv from 'dotenv';
import express from 'express';
import cors from 'cors';
import { fileURLToPath } from 'node:url';
import {
  ALL_FEATURE_KEYS,
  BUNDLE_PRESETS,
  getFeatureFlagsMap,
  initDatabase,
  restoreAllDemoData,
  wipeAllDemoData,
} from './db.js';
import {
  BookingError,
  createUnifiedBooking,
  getAvailableSlots,
  listBookingsWithItems,
} from './bookingEngine.js';
import {
  attachAuth,
  constantTimeEqual,
  getOwnerMasterPassword,
  hashPassword,
  isFeatureEnabled,
  normalizeEgyptPhone,
  normalizeNationalId,
  requireAuth,
  requireFeature,
  requireOwnerMaster,
  requireRole,
  signToken,
  verifyPassword,
  type AuthenticatedRequest,
} from './security.js';
import type { BundlePresetId, FeatureKey, UserRole } from './types.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const PORT = Number(process.env.PORT || 4100);
const DB_PATH = path.resolve(__dirname, '..', process.env.DB_PATH || './data/medicalplus.db');
const db = initDatabase(DB_PATH);

const app = express();
app.use(cors());
app.use(express.json({ limit: '2mb' }));
app.use(attachAuth);

function mapFacility(r: Record<string, unknown>) {
  return {
    id: String(r.id),
    nameAr: String(r.name_ar),
    nameEn: String(r.name_en),
    facilityType: String(r.facility_type),
    taglineAr: String(r.tagline_ar),
    logoText: String(r.logo_text),
    address: String(r.address),
    phone: String(r.phone),
    whatsapp: String(r.whatsapp),
    workingHours: String(r.working_hours),
    currency: 'EGP' as const,
    defaultMode: String(r.default_mode),
  };
}

function mapBranch(r: Record<string, unknown>) {
  return {
    id: String(r.id),
    nameAr: String(r.name_ar),
    nameEn: String(r.name_en),
    governorate: String(r.governorate),
    address: String(r.address),
    phone: String(r.phone),
    whatsapp: String(r.whatsapp),
    workingHours: String(r.working_hours),
    isActive: Number(r.is_active) === 1,
  };
}

function mapSpecialty(r: Record<string, unknown>) {
  return {
    id: String(r.id),
    nameAr: String(r.name_ar),
    nameEn: String(r.name_en),
    sector: String(r.sector) as 'human' | 'vet',
    iconName: String(r.icon_name),
    descriptionAr: String(r.description_ar),
    isActive: Number(r.is_active) === 1,
  };
}

function mapDoctor(r: Record<string, unknown>) {
  return {
    id: String(r.id),
    nameAr: String(r.name_ar),
    titleAr: String(r.title_ar),
    rankAr: String(r.rank_ar || 'استشاري'),
    specialtyId: String(r.specialty_id),
    branchId: String(r.branch_id),
    sector: String(r.sector) as 'human' | 'vet',
    consultationPrice: Number(r.consultation_price),
    followupPrice: Number(r.followup_price),
    slotDurationMinutes: Number(r.slot_duration_minutes),
    workStart: String(r.work_start),
    workEnd: String(r.work_end),
    workDays: String(r.work_days),
    bioAr: String(r.bio_ar),
    isActive: Number(r.is_active) === 1,
  };
}

function mapNurse(r: Record<string, unknown>) {
  return {
    id: String(r.id),
    nameAr: String(r.name_ar),
    roleTitle: String(r.role_title),
    departmentName: String(r.department_name),
    branchId: String(r.branch_id),
    phone: String(r.phone),
    shiftHours: String(r.shift_hours),
    isActive: Number(r.is_active) === 1,
  };
}

function mapHospitalService(r: Record<string, unknown>) {
  return {
    id: String(r.id),
    nameAr: String(r.name_ar),
    wingCategory: String(r.wing_category),
    unitId: String(r.unit_id),
    unitNameAr: String(r.unit_name_ar),
    priceEgp: Number(r.price_egp),
    durationMinutes: Number(r.duration_minutes),
    notesAr: String(r.notes_ar),
    isActive: Number(r.is_active) === 1,
  };
}

function mapPharmacyItem(r: Record<string, unknown>) {
  return {
    id: String(r.id),
    code: String(r.code),
    nameAr: String(r.name_ar),
    category: String(r.category),
    stockQty: Number(r.stock_qty),
    priceEgp: Number(r.price_egp),
    requiresPrescription: Number(r.requires_prescription) === 1,
    expiryDate: String(r.expiry_date || ''),
    notesAr: String(r.notes_ar || ''),
    isActive: Number(r.is_active) === 1,
  };
}

function mapStaffMember(r: Record<string, unknown>) {
  return {
    id: String(r.id),
    fullName: String(r.full_name),
    nationalId: String(r.national_id),
    jobTitle: String(r.job_title),
    division: String(r.division),
    departmentOrGate: String(r.department_or_gate),
    branchId: String(r.branch_id),
    phone: String(r.phone),
    shiftHours: String(r.shift_hours),
    isActive: Number(r.is_active) === 1,
    loginEmail: String(r.login_email || ''),
    createdAt: String(r.created_at),
  };
}

function mapSecurityLog(r: Record<string, unknown>) {
  return {
    id: String(r.id),
    gateName: String(r.gate_name),
    guardName: String(r.guard_name),
    visitorOrPlate: String(r.visitor_or_plate),
    logType: String(r.log_type),
    notes: String(r.notes || ''),
    createdAt: String(r.created_at),
  };
}

function mapLab(r: Record<string, unknown>) {
  return {
    id: String(r.id),
    code: String(r.code),
    nameAr: String(r.name_ar),
    category: String(r.category),
    priceEgp: Number(r.price_egp),
    durationMinutes: Number(r.duration_minutes),
    sampleType: String(r.sample_type),
    preparationAr: String(r.preparation_ar),
    turnaroundHours: Number(r.turnaround_hours),
    isPackage: Number(r.is_package) === 1,
    isActive: Number(r.is_active) === 1,
  };
}

function mapRadiology(r: Record<string, unknown>) {
  return {
    id: String(r.id),
    code: String(r.code),
    nameAr: String(r.name_ar),
    tier: String(r.tier),
    deviceId: String(r.device_id),
    deviceNameAr: String(r.device_name_ar),
    priceEgp: Number(r.price_egp),
    durationMinutes: Number(r.duration_minutes),
    requiresContrast: Number(r.requires_contrast) === 1,
    preparationAr: String(r.preparation_ar),
    isActive: Number(r.is_active) === 1,
  };
}

function mapDialysis(r: Record<string, unknown>) {
  return {
    id: String(r.id),
    nameAr: String(r.name_ar),
    unitId: String(r.unit_id),
    unitNameAr: String(r.unit_name_ar),
    category: String(r.category),
    priceEgp: Number(r.price_egp),
    durationMinutes: Number(r.duration_minutes),
    notesAr: String(r.notes_ar),
    isActive: Number(r.is_active) === 1,
  };
}

function mapVet(r: Record<string, unknown>) {
  return {
    id: String(r.id),
    nameAr: String(r.name_ar),
    category: String(r.category),
    roomId: String(r.room_id),
    roomNameAr: String(r.room_name_ar),
    priceEgp: Number(r.price_egp),
    durationMinutes: Number(r.duration_minutes),
    notesAr: String(r.notes_ar),
    isActive: Number(r.is_active) === 1,
  };
}

function logAudit(actorEmail: string, action: string, details: string) {
  db.prepare(
    'INSERT INTO audit_logs (id, actor_email, action, details, created_at) VALUES (?, ?, ?, ?, ?)'
  ).run(`aud-${crypto.randomUUID().slice(0, 8)}`, actorEmail, action, details, new Date().toISOString());
}

// Health check
app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'MedicalPlus Pro API v1.1.0',
    currency: 'EGP',
    timezone: 'Africa/Cairo',
    sqlite: true,
  });
});

// Bootstrap payload — HARD-ENFORCES every lock including human_medicine vs veterinary_clinic!
app.get('/api/bootstrap', (req: AuthenticatedRequest, res) => {
  const facilityRow = db.prepare('SELECT * FROM facility_config LIMIT 1').get() as Record<string, unknown>;
  const featureFlags = getFeatureFlagsMap(db);
  const humanOn = featureFlags.human_medicine;
  const vetOn = featureFlags.veterinary_clinic;

  const allBranches = (db.prepare('SELECT * FROM branches ORDER BY id').all() as Array<Record<string, unknown>>).map(
    mapBranch
  );
  const branches = featureFlags.multi_branch ? allBranches : allBranches.slice(0, 1);

  const allSpecialties = (
    db.prepare('SELECT * FROM specialties ORDER BY rowid').all() as Array<Record<string, unknown>>
  ).map(mapSpecialty);
  const specialties = allSpecialties.filter(
    (s) => (s.sector === 'human' && humanOn) || (s.sector === 'vet' && vetOn)
  );

  const allDoctors = (db.prepare('SELECT * FROM doctors ORDER BY rowid').all() as Array<Record<string, unknown>>).map(
    mapDoctor
  );
  let doctors = allDoctors.filter(
    (d) => (d.sector === 'human' && humanOn && featureFlags.clinics_consultations) || (d.sector === 'vet' && vetOn)
  );
  if (!featureFlags.multi_doctor && doctors.length > 1) {
    doctors = doctors.slice(0, 1);
  }

  const nursingStaff = featureFlags.nursing_staff
    ? (db.prepare('SELECT * FROM nursing_staff ORDER BY rowid').all() as Array<Record<string, unknown>>).map(mapNurse)
    : [];

  const hospitalServices =
    humanOn && featureFlags.hospital_wing
      ? (db.prepare('SELECT * FROM hospital_services ORDER BY rowid').all() as Array<Record<string, unknown>>).map(
          mapHospitalService
        )
      : [];

  const pharmacyItems = featureFlags.pharmacy_division
    ? (db.prepare('SELECT * FROM pharmacy_items ORDER BY rowid').all() as Array<Record<string, unknown>>).map(
        mapPharmacyItem
      )
    : [];

  const staffMembers =
    featureFlags.staff_hr || featureFlags.nursing_staff || featureFlags.security_gates
      ? (db.prepare('SELECT * FROM staff_members ORDER BY rowid').all() as Array<Record<string, unknown>>)
          .map(mapStaffMember)
          .filter((st) => {
            if (st.division === 'security') return featureFlags.security_gates;
            if (st.division === 'nursing') return featureFlags.nursing_staff || featureFlags.staff_hr;
            if (st.division === 'pharmacy') return featureFlags.pharmacy_division || featureFlags.staff_hr;
            return featureFlags.staff_hr;
          })
      : [];

  const securityLogs = featureFlags.security_gates
    ? (
        db.prepare('SELECT * FROM security_gate_logs ORDER BY created_at DESC').all() as Array<
          Record<string, unknown>
        >
      ).map(mapSecurityLog)
    : [];

  const labTests =
    humanOn && featureFlags.medical_lab
      ? (db.prepare('SELECT * FROM lab_tests ORDER BY rowid').all() as Array<Record<string, unknown>>).map(mapLab)
      : [];

  const radiologyExams =
    humanOn && featureFlags.radiology_imaging
      ? (db.prepare('SELECT * FROM radiology_exams ORDER BY rowid').all() as Array<Record<string, unknown>>).map(
          mapRadiology
        )
      : [];

  const dialysisServices =
    humanOn && featureFlags.dialysis_specialized
      ? (db.prepare('SELECT * FROM dialysis_services ORDER BY rowid').all() as Array<Record<string, unknown>>).map(
          mapDialysis
        )
      : [];

  const vetServices = vetOn
    ? (db.prepare('SELECT * FROM vet_services ORDER BY rowid').all() as Array<Record<string, unknown>>).map(mapVet)
    : [];

  let currentUser = null;
  if (req.user) {
    const u = db
      .prepare('SELECT id, full_name, email, phone, role, is_active, created_at FROM users WHERE id = ?')
      .get(req.user.sub) as Record<string, unknown> | undefined;
    if (u && Number(u.is_active) === 1) {
      currentUser = {
        id: String(u.id),
        fullName: String(u.full_name),
        email: String(u.email),
        phone: String(u.phone),
        role: String(u.role) as UserRole,
        isActive: true,
        createdAt: String(u.created_at),
      };
    }
  }

  res.json({
    facility: mapFacility(facilityRow),
    featureFlags,
    presets: BUNDLE_PRESETS,
    branches,
    specialties,
    doctors,
    nursingStaff,
    hospitalServices,
    pharmacyItems,
    staffMembers,
    securityLogs,
    labTests,
    radiologyExams,
    dialysisServices,
    vetServices,
    user: currentUser,
  });
});

// ================= AUTH & ACCOUNTS =================
app.post('/api/auth/login', (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  const password = String(req.body?.password || '');
  if (!email || !password) {
    res.status(400).json({ error: 'MISSING_CREDENTIALS', message: 'يرجى إدخال البريد الإلكتروني وكلمة المرور.' });
    return;
  }

  const row = db.prepare('SELECT * FROM users WHERE lower(email) = ?').get(email) as
    | Record<string, unknown>
    | undefined;
  if (!row || !verifyPassword(password, String(row.password_hash))) {
    res.status(401).json({ error: 'INVALID_CREDENTIALS', message: 'بيانات الدخول غير صحيحة.' });
    return;
  }
  if (Number(row.is_active) !== 1) {
    res.status(403).json({ error: 'ACCOUNT_DISABLED', message: 'هذا الحساب موقوف مؤقتاً.' });
    return;
  }

  const role = String(row.role) as UserRole;
  if (!isFeatureEnabled(db, 'accounts_auth') && role !== 'owner' && role !== 'admin') {
    res.status(403).json({
      error: 'MODULE_LOCKED',
      feature: 'accounts_auth',
      message: 'تسجيل دخول المرضى والطاقم مقفول حالياً من قِبل المالك.',
    });
    return;
  }

  const user = {
    id: String(row.id),
    fullName: String(row.full_name),
    email: String(row.email),
    phone: String(row.phone),
    role,
    isActive: true,
    createdAt: String(row.created_at),
  };

  const token = signToken({
    sub: user.id,
    role: user.role,
    email: user.email,
    fullName: user.fullName,
  });

  res.json({ token, user });
});

app.post('/api/auth/register', (req, res) => {
  if (!isFeatureEnabled(db, 'accounts_auth')) {
    res.status(403).json({
      error: 'MODULE_LOCKED',
      feature: 'accounts_auth',
      message: 'إنشاء الحسابات مقفول حالياً من قِبل المالك.',
    });
    return;
  }

  const fullName = String(req.body?.fullName || '').trim();
  const email = String(req.body?.email || '').trim().toLowerCase();
  const password = String(req.body?.password || '');
  const phoneCheck = normalizeEgyptPhone(String(req.body?.phone || ''));
  const accountType = req.body?.accountType === 'staff' ? 'staff' : 'patient';

  if (fullName.length < 2) {
    res.status(400).json({ error: 'INVALID_NAME', message: 'يرجى إدخال الاسم الكامل.' });
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    res.status(400).json({ error: 'INVALID_EMAIL', message: 'يرجى إدخال بريد إلكتروني صحيح.' });
    return;
  }
  if (!phoneCheck.valid) {
    res.status(400).json({ error: 'INVALID_EGYPT_PHONE', message: 'يرجى إدخال رقم هاتف مصري صحيح (010/011/012/015).' });
    return;
  }
  if (password.length < 6) {
    res.status(400).json({ error: 'WEAK_PASSWORD', message: 'كلمة المرور يجب أن لا تقل عن 6 أحرف.' });
    return;
  }

  let nationalIdClean = '';
  if (accountType === 'staff') {
    const nid = normalizeNationalId(String(req.body?.nationalId || ''));
    if (!nid.valid) {
      res.status(400).json({ error: 'INVALID_NATIONAL_ID', message: 'رقم البطاقة الشخصية (الرقم القومي) يجب أن يكون 14 رقماً.' });
      return;
    }
    nationalIdClean = nid.clean;
  }

  const exists = db.prepare('SELECT id FROM users WHERE lower(email) = ?').get(email);
  if (exists) {
    res.status(409).json({ error: 'EMAIL_EXISTS', message: 'هذا البريد الإلكتروني مسجل بالفعل.' });
    return;
  }

  const id = `usr-${crypto.randomUUID().slice(0, 8)}`;
  const nowIso = new Date().toISOString();
  const role: UserRole = accountType === 'staff' ? 'staff' : 'patient';

  db.prepare(
    'INSERT INTO users (id, full_name, email, phone, role, password_hash, is_active, created_at) VALUES (?, ?, ?, ?, ?, ?, 1, ?)'
  ).run(id, fullName, email, phoneCheck.local, role, hashPassword(password), nowIso);

  if (accountType === 'staff') {
    const stId = `stf-${crypto.randomUUID().slice(0, 8)}`;
    db.prepare(`
      INSERT INTO staff_members (
        id, full_name, national_id, job_title, division, department_or_gate,
        branch_id, phone, shift_hours, is_active, login_email, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)
    `).run(
      stId,
      fullName,
      nationalIdClean,
      String(req.body?.jobTitle || 'موظف استقبال'),
      String(req.body?.division || 'admin'),
      String(req.body?.departmentOrGate || 'الإدارة والاستقبال'),
      String(req.body?.branchId || 'br-maadi'),
      phoneCheck.local,
      String(req.body?.shiftHours || 'صباحي 09:00 - 17:00'),
      email,
      nowIso
    );
  }

  const user = {
    id,
    fullName,
    email,
    phone: phoneCheck.local,
    role,
    isActive: true,
    createdAt: nowIso,
  };
  const token = signToken({ sub: id, role, email, fullName });
  res.status(201).json({ token, user });
});

app.get('/api/auth/me', requireAuth, (req: AuthenticatedRequest, res) => {
  const row = db
    .prepare('SELECT id, full_name, email, phone, role, is_active, created_at FROM users WHERE id = ?')
    .get(req.user!.sub) as Record<string, unknown> | undefined;
  if (!row) {
    res.status(404).json({ error: 'NOT_FOUND', message: 'الحساب غير موجود.' });
    return;
  }
  res.json({
    user: {
      id: String(row.id),
      fullName: String(row.full_name),
      email: String(row.email),
      phone: String(row.phone),
      role: String(row.role),
      isActive: Number(row.is_active) === 1,
      createdAt: String(row.created_at),
    },
  });
});

app.post('/api/auth/change-password', requireAuth, (req: AuthenticatedRequest, res) => {
  const currentPassword = String(req.body?.currentPassword || '');
  const newPassword = String(req.body?.newPassword || '');
  if (newPassword.length < 6) {
    res.status(400).json({ error: 'WEAK_PASSWORD', message: 'كلمة المرور الجديدة يجب أن لا تقل عن 6 أحرف.' });
    return;
  }
  const row = db.prepare('SELECT password_hash FROM users WHERE id = ?').get(req.user!.sub) as
    | { password_hash: string }
    | undefined;
  if (!row || !verifyPassword(currentPassword, row.password_hash)) {
    res.status(401).json({ error: 'WRONG_PASSWORD', message: 'كلمة المرور الحالية غير صحيحة.' });
    return;
  }
  db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(hashPassword(newPassword), req.user!.sub);
  res.json({ ok: true, message: 'تم تحديث كلمة المرور بنجاح.' });
});

// Admin User Management
app.get('/api/users', requireRole('owner', 'admin'), (_req, res) => {
  const rows = db
    .prepare('SELECT id, full_name, email, phone, role, is_active, created_at FROM users ORDER BY created_at DESC')
    .all() as Array<Record<string, unknown>>;
  res.json({
    users: rows.map((u) => ({
      id: String(u.id),
      fullName: String(u.full_name),
      email: String(u.email),
      phone: String(u.phone),
      role: String(u.role),
      isActive: Number(u.is_active) === 1,
      createdAt: String(u.created_at),
    })),
  });
});

app.post('/api/users', requireRole('owner', 'admin'), (req: AuthenticatedRequest, res) => {
  const fullName = String(req.body?.fullName || '').trim();
  const email = String(req.body?.email || '').trim().toLowerCase();
  const phoneCheck = normalizeEgyptPhone(String(req.body?.phone || ''));
  const role = String(req.body?.role || 'patient') as UserRole;
  const password = String(req.body?.password || '');

  if (role === 'owner' && req.user!.role !== 'owner') {
    res.status(403).json({ error: 'FORBIDDEN', message: 'لا يمكن إنشاء حساب مالك إلا بواسطة المالك.' });
    return;
  }
  if (!fullName || !email || !phoneCheck.valid || password.length < 6) {
    res.status(400).json({ error: 'INVALID_INPUT', message: 'يرجى استيفاء جميع الحقول بشكل صحيح.' });
    return;
  }
  if (db.prepare('SELECT id FROM users WHERE lower(email) = ?').get(email)) {
    res.status(409).json({ error: 'EMAIL_EXISTS', message: 'البريد مسجل مسبقاً.' });
    return;
  }
  const id = `usr-${crypto.randomUUID().slice(0, 8)}`;
  const nowIso = new Date().toISOString();
  db.prepare(
    'INSERT INTO users (id, full_name, email, phone, role, password_hash, is_active, created_at) VALUES (?, ?, ?, ?, ?, ?, 1, ?)'
  ).run(id, fullName, email, phoneCheck.local, role, hashPassword(password), nowIso);
  logAudit(req.user!.email, 'CREATE_USER', `Created user ${email} (${role})`);
  res.status(201).json({
    user: { id, fullName, email, phone: phoneCheck.local, role, isActive: true, createdAt: nowIso },
  });
});

app.put('/api/users/:id', requireRole('owner', 'admin'), (req: AuthenticatedRequest, res) => {
  const target = db.prepare('SELECT * FROM users WHERE id = ?').get(String(req.params.id)) as
    | Record<string, unknown>
    | undefined;
  if (!target) {
    res.status(404).json({ error: 'NOT_FOUND', message: 'المستخدم غير موجود.' });
    return;
  }
  if (String(target.role) === 'owner' && req.user!.role !== 'owner') {
    res.status(403).json({ error: 'FORBIDDEN', message: 'لا يمكن تعديل حساب المالك.' });
    return;
  }

  const fullName = String(req.body?.fullName ?? target.full_name).trim();
  const phoneRaw = String(req.body?.phone ?? target.phone);
  const phoneCheck = normalizeEgyptPhone(phoneRaw);
  const isActive = req.body?.isActive !== undefined ? (req.body.isActive ? 1 : 0) : Number(target.is_active);
  const newRole = (req.body?.role ?? target.role) as UserRole;
  const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword.trim() : '';

  if (!phoneCheck.valid) {
    res.status(400).json({ error: 'INVALID_EGYPT_PHONE', message: 'رقم الهاتف غير صالح.' });
    return;
  }

  const passHash = newPassword.length >= 6 ? hashPassword(newPassword) : String(target.password_hash);
  db.prepare('UPDATE users SET full_name = ?, phone = ?, role = ?, is_active = ?, password_hash = ? WHERE id = ?').run(
    fullName,
    phoneCheck.local,
    String(target.role) === 'owner' ? 'owner' : newRole,
    String(target.role) === 'owner' ? 1 : isActive,
    passHash,
    String(req.params.id)
  );
  res.json({ ok: true });
});

app.delete('/api/users/:id', requireRole('owner', 'admin'), (req, res) => {
  const target = db.prepare('SELECT role FROM users WHERE id = ?').get(String(req.params.id)) as
    | { role: string }
    | undefined;
  if (!target) {
    res.status(404).json({ error: 'NOT_FOUND', message: 'المستخدم غير موجود.' });
    return;
  }
  if (target.role === 'owner') {
    res.status(403).json({ error: 'FORBIDDEN', message: 'لا يمكن حذف حساب المالك الرئيسي.' });
    return;
  }
  db.prepare('DELETE FROM users WHERE id = ?').run(String(req.params.id));
  res.json({ ok: true });
});

// ================= OWNER FEATURE LOCKS & PRESETS =================
app.post('/api/owner/verify', (req, res) => {
  const password = String(req.body?.masterPassword || '');
  if (!password || !constantTimeEqual(password, getOwnerMasterPassword())) {
    res.status(403).json({
      error: 'INVALID_OWNER_PASSWORD',
      message: 'كلمة المرور الرئيسية للمالك غير صحيحة.',
    });
    return;
  }
  const ownerUnlockToken = signToken(
    {
      sub: 'owner-master-gate',
      role: 'owner',
      email: 'owner@medicalplus.eg',
      fullName: 'Owner Master Gate',
      ownerUnlocked: true,
    },
    60 * 60 * 4
  );
  res.json({ unlocked: true, ownerUnlockToken, featureFlags: getFeatureFlagsMap(db), presets: BUNDLE_PRESETS });
});

app.get('/api/owner/features', requireOwnerMaster, (_req, res) => {
  res.json({ featureFlags: getFeatureFlagsMap(db), presets: BUNDLE_PRESETS });
});

app.put('/api/owner/features', requireOwnerMaster, (req: AuthenticatedRequest, res) => {
  const updates = req.body?.features as Partial<Record<FeatureKey, boolean>> | undefined;
  if (!updates || typeof updates !== 'object') {
    res.status(400).json({ error: 'INVALID_INPUT', message: 'يرجى تحديد المميزات المطلوب تعديلها.' });
    return;
  }
  const nowIso = new Date().toISOString();
  const stmt = db.prepare('UPDATE feature_flags SET enabled = ?, updated_at = ? WHERE feature_key = ?');
  for (const key of ALL_FEATURE_KEYS) {
    if (typeof updates[key] === 'boolean') {
      stmt.run(updates[key] ? 1 : 0, nowIso, key);
    }
  }
  logAudit(req.user?.email || 'owner-master', 'UPDATE_FEATURES', JSON.stringify(updates));
  res.json({ featureFlags: getFeatureFlagsMap(db) });
});

app.post('/api/owner/preset', requireOwnerMaster, (req: AuthenticatedRequest, res) => {
  const presetId = String(req.body?.presetId || '') as BundlePresetId;
  const preset = BUNDLE_PRESETS[presetId];
  if (!preset) {
    res.status(400).json({ error: 'INVALID_PRESET', message: 'الباقة المطلوبة غير موجودة.' });
    return;
  }
  const nowIso = new Date().toISOString();
  const stmt = db.prepare('UPDATE feature_flags SET enabled = ?, updated_at = ? WHERE feature_key = ?');
  for (const key of ALL_FEATURE_KEYS) {
    stmt.run(preset.flags[key] ? 1 : 0, nowIso, key);
  }
  logAudit(req.user?.email || 'owner-master', 'APPLY_PRESET', presetId);
  res.json({ presetId, featureFlags: getFeatureFlagsMap(db) });
});

// ================= WIPE & RESTORE DEMO DATA =================
app.post('/api/admin/wipe-demo-data', requireRole('owner', 'admin'), (req: AuthenticatedRequest, res) => {
  if (req.body?.confirmWipe !== 'WIPE_ALL_DEMO_DATA') {
    res.status(400).json({
      error: 'CONFIRMATION_REQUIRED',
      message: 'يرجى تأكيد مسح جميع البيانات التجريبية وتصفير السجلات.',
    });
    return;
  }
  wipeAllDemoData(db);
  logAudit(req.user!.email, 'WIPE_ALL_DEMO_DATA', 'Wiped all demo/seed records preserving owner/admin & feature gates');
  res.json({ ok: true, message: 'تم مسح جميع البيانات التجريبية وتصفير السجلات بنجاح.' });
});

app.post('/api/admin/restore-demo-data', requireRole('owner', 'admin'), (req: AuthenticatedRequest, res) => {
  restoreAllDemoData(db);
  logAudit(req.user!.email, 'RESTORE_DEMO_DATA', 'Restored full Egyptian demo dataset');
  res.json({ ok: true, message: 'تمت استعادة البيانات الافتراضية الكاملة بنجاح.' });
});

// ================= ADMIN CRUD =================
app.put('/api/admin/facility', requireRole('owner', 'admin'), (req: AuthenticatedRequest, res) => {
  const current = db.prepare('SELECT * FROM facility_config LIMIT 1').get() as Record<string, unknown>;
  const b = req.body || {};
  db.prepare(`
    UPDATE facility_config SET
      name_ar = ?, name_en = ?, facility_type = ?, tagline_ar = ?, logo_text = ?,
      address = ?, phone = ?, whatsapp = ?, working_hours = ?, default_mode = ?
    WHERE id = ?
  `).run(
    String(b.nameAr ?? current.name_ar),
    String(b.nameEn ?? current.name_en),
    String(b.facilityType ?? current.facility_type),
    String(b.taglineAr ?? current.tagline_ar),
    String(b.logoText ?? current.logo_text),
    String(b.address ?? current.address),
    String(b.phone ?? current.phone),
    String(b.whatsapp ?? current.whatsapp),
    String(b.workingHours ?? current.working_hours),
    String(b.defaultMode ?? current.default_mode),
    String(current.id)
  );
  logAudit(req.user!.email, 'UPDATE_FACILITY', String(b.nameAr ?? current.name_ar));
  const updated = db.prepare('SELECT * FROM facility_config LIMIT 1').get() as Record<string, unknown>;
  res.json({ facility: mapFacility(updated) });
});

// Branches
app.post('/api/admin/branches', requireRole('owner', 'admin'), requireFeature(db, 'multi_branch'), (req, res) => {
  const b = req.body || {};
  const id = `br-${crypto.randomUUID().slice(0, 6)}`;
  db.prepare(`
    INSERT INTO branches (id, name_ar, name_en, governorate, address, phone, whatsapp, working_hours, is_active)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)
  `).run(
    id,
    String(b.nameAr || 'فرع جديد'),
    String(b.nameEn || 'New Branch'),
    String(b.governorate || 'القاهرة'),
    String(b.address || ''),
    String(b.phone || '01022334455'),
    String(b.whatsapp || b.phone || '01022334455'),
    String(b.workingHours || '09:00 - 22:00')
  );
  const row = db.prepare('SELECT * FROM branches WHERE id = ?').get(id) as Record<string, unknown>;
  res.status(201).json({ branch: mapBranch(row) });
});

app.put('/api/admin/branches/:id', requireRole('owner', 'admin'), (req, res) => {
  const b = req.body || {};
  const cur = db.prepare('SELECT * FROM branches WHERE id = ?').get(String(req.params.id)) as Record<string, unknown> | undefined;
  if (!cur) {
    res.status(404).json({ error: 'NOT_FOUND', message: 'الفرع غير موجود.' });
    return;
  }
  db.prepare(`
    UPDATE branches SET name_ar = ?, name_en = ?, governorate = ?, address = ?, phone = ?, whatsapp = ?, working_hours = ?, is_active = ?
    WHERE id = ?
  `).run(
    String(b.nameAr ?? cur.name_ar),
    String(b.nameEn ?? cur.name_en),
    String(b.governorate ?? cur.governorate),
    String(b.address ?? cur.address),
    String(b.phone ?? cur.phone),
    String(b.whatsapp ?? cur.whatsapp),
    String(b.workingHours ?? cur.working_hours),
    b.isActive !== undefined ? (b.isActive ? 1 : 0) : Number(cur.is_active),
    String(req.params.id)
  );
  const row = db.prepare('SELECT * FROM branches WHERE id = ?').get(String(req.params.id)) as Record<string, unknown>;
  res.json({ branch: mapBranch(row) });
});

app.delete('/api/admin/branches/:id', requireRole('owner', 'admin'), (req, res) => {
  const count = (db.prepare('SELECT COUNT(*) as c FROM branches').get() as { c: number }).c;
  if (count <= 1) {
    res.status(400).json({ error: 'LAST_BRANCH', message: 'يجب الإبقاء على فرع واحد على الأقل.' });
    return;
  }
  db.prepare('DELETE FROM branches WHERE id = ?').run(String(req.params.id));
  res.json({ ok: true });
});

// Specialties
app.post('/api/admin/specialties', requireRole('owner', 'admin'), (req, res) => {
  const b = req.body || {};
  const id = `spec-${crypto.randomUUID().slice(0, 6)}`;
  db.prepare(
    'INSERT INTO specialties (id, name_ar, name_en, sector, icon_name, description_ar, is_active) VALUES (?, ?, ?, ?, ?, ?, 1)'
  ).run(
    id,
    String(b.nameAr || 'تخصص جديد'),
    String(b.nameEn || 'New Specialty'),
    b.sector === 'vet' ? 'vet' : 'human',
    String(b.iconName || 'Stethoscope'),
    String(b.descriptionAr || '')
  );
  const row = db.prepare('SELECT * FROM specialties WHERE id = ?').get(id) as Record<string, unknown>;
  res.status(201).json({ specialty: mapSpecialty(row) });
});

app.put('/api/admin/specialties/:id', requireRole('owner', 'admin'), (req, res) => {
  const cur = db.prepare('SELECT * FROM specialties WHERE id = ?').get(String(req.params.id)) as Record<string, unknown> | undefined;
  if (!cur) {
    res.status(404).json({ error: 'NOT_FOUND', message: 'التخصص غير موجود.' });
    return;
  }
  const b = req.body || {};
  db.prepare(
    'UPDATE specialties SET name_ar = ?, name_en = ?, sector = ?, icon_name = ?, description_ar = ?, is_active = ? WHERE id = ?'
  ).run(
    String(b.nameAr ?? cur.name_ar),
    String(b.nameEn ?? cur.name_en),
    b.sector ?? cur.sector,
    String(b.iconName ?? cur.icon_name),
    String(b.descriptionAr ?? cur.description_ar),
    b.isActive !== undefined ? (b.isActive ? 1 : 0) : Number(cur.is_active),
    String(req.params.id)
  );
  const row = db.prepare('SELECT * FROM specialties WHERE id = ?').get(String(req.params.id)) as Record<string, unknown>;
  res.json({ specialty: mapSpecialty(row) });
});

app.delete('/api/admin/specialties/:id', requireRole('owner', 'admin'), (req, res) => {
  db.prepare('DELETE FROM specialties WHERE id = ?').run(String(req.params.id));
  res.json({ ok: true });
});

// Doctors + Replace Doctor (with rankAr)
app.post('/api/admin/doctors', requireRole('owner', 'admin'), (req, res) => {
  const b = req.body || {};
  const isVet = b.sector === 'vet';
  if (isVet && !isFeatureEnabled(db, 'veterinary_clinic')) {
    res.status(403).json({ error: 'MODULE_LOCKED', feature: 'veterinary_clinic', message: 'القطاع البيطري مقفول حالياً.' });
    return;
  }
  if (!isVet && (!isFeatureEnabled(db, 'human_medicine') || !isFeatureEnabled(db, 'clinics_consultations'))) {
    res.status(403).json({ error: 'MODULE_LOCKED', feature: 'clinics_consultations', message: 'العيادات البشرية مقفولة حالياً.' });
    return;
  }

  const activeCount = (db.prepare('SELECT COUNT(*) as c FROM doctors WHERE is_active = 1').get() as { c: number }).c;
  if (!isFeatureEnabled(db, 'multi_doctor') && activeCount >= 1) {
    res.status(403).json({
      error: 'MODULE_LOCKED',
      feature: 'multi_doctor',
      message: 'ميزة تعدد الأطباء مقفولة حالياً. يمكنك تبديل الطبيب الحالي أو فتح الميزة من قفل المالك.',
    });
    return;
  }

  const id = `doc-${crypto.randomUUID().slice(0, 6)}`;
  db.prepare(`
    INSERT INTO doctors (
      id, name_ar, title_ar, rank_ar, specialty_id, branch_id, sector,
      consultation_price, followup_price, slot_duration_minutes,
      work_start, work_end, work_days, bio_ar, is_active
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
  `).run(
    id,
    String(b.nameAr || 'د. طبيب جديد'),
    String(b.titleAr || b.rankAr || 'أخصائي'),
    String(b.rankAr || 'أخصائي'),
    String(b.specialtyId || 'spec-internal'),
    String(b.branchId || 'br-maadi'),
    isVet ? 'vet' : 'human',
    Number(b.consultationPrice ?? 350),
    Number(b.followupPrice ?? 120),
    Number(b.slotDurationMinutes ?? 20),
    String(b.workStart || '10:00'),
    String(b.workEnd || '22:00'),
    String(b.workDays || 'السبت - الخميس'),
    String(b.bioAr || '')
  );
  const row = db.prepare('SELECT * FROM doctors WHERE id = ?').get(id) as Record<string, unknown>;
  res.status(201).json({ doctor: mapDoctor(row) });
});

app.put('/api/admin/doctors/:id', requireRole('owner', 'admin'), (req, res) => {
  const cur = db.prepare('SELECT * FROM doctors WHERE id = ?').get(String(req.params.id)) as Record<string, unknown> | undefined;
  if (!cur) {
    res.status(404).json({ error: 'NOT_FOUND', message: 'الطبيب غير موجود.' });
    return;
  }
  const b = req.body || {};
  db.prepare(`
    UPDATE doctors SET
      name_ar = ?, title_ar = ?, rank_ar = ?, specialty_id = ?, branch_id = ?, sector = ?,
      consultation_price = ?, followup_price = ?, slot_duration_minutes = ?,
      work_start = ?, work_end = ?, work_days = ?, bio_ar = ?, is_active = ?
    WHERE id = ?
  `).run(
    String(b.nameAr ?? cur.name_ar),
    String(b.titleAr ?? cur.title_ar),
    String(b.rankAr ?? cur.rank_ar ?? 'استشاري'),
    String(b.specialtyId ?? cur.specialty_id),
    String(b.branchId ?? cur.branch_id),
    b.sector ?? cur.sector,
    Number(b.consultationPrice ?? cur.consultation_price),
    Number(b.followupPrice ?? cur.followup_price),
    Number(b.slotDurationMinutes ?? cur.slot_duration_minutes),
    String(b.workStart ?? cur.work_start),
    String(b.workEnd ?? cur.work_end),
    String(b.workDays ?? cur.work_days),
    String(b.bioAr ?? cur.bio_ar),
    b.isActive !== undefined ? (b.isActive ? 1 : 0) : Number(cur.is_active),
    String(req.params.id)
  );
  const row = db.prepare('SELECT * FROM doctors WHERE id = ?').get(String(req.params.id)) as Record<string, unknown>;
  res.json({ doctor: mapDoctor(row) });
});

app.post('/api/admin/doctors/:id/replace', requireRole('owner', 'admin'), (req: AuthenticatedRequest, res) => {
  const cur = db.prepare('SELECT * FROM doctors WHERE id = ?').get(String(req.params.id)) as Record<string, unknown> | undefined;
  if (!cur) {
    res.status(404).json({ error: 'NOT_FOUND', message: 'الطبيب غير موجود.' });
    return;
  }
  const newNameAr = String(req.body?.newNameAr || '').trim();
  if (newNameAr.length < 3) {
    res.status(400).json({ error: 'INVALID_NAME', message: 'يرجى إدخال اسم الطبيب البديل الجديد.' });
    return;
  }
  const oldName = String(cur.name_ar);
  const newTitleAr = String(req.body?.newTitleAr ?? cur.title_ar);
  const newRankAr = String(req.body?.newRankAr ?? cur.rank_ar ?? 'استشاري');
  const consultationPrice = Number(req.body?.consultationPrice ?? cur.consultation_price);
  const followupPrice = Number(req.body?.followupPrice ?? cur.followup_price);
  const bioAr = String(req.body?.bioAr ?? cur.bio_ar);

  db.prepare(
    'UPDATE doctors SET name_ar = ?, title_ar = ?, rank_ar = ?, consultation_price = ?, followup_price = ?, bio_ar = ? WHERE id = ?'
  ).run(newNameAr, newTitleAr, newRankAr, consultationPrice, followupPrice, bioAr, String(req.params.id));

  logAudit(req.user!.email, 'REPLACE_DOCTOR', `Replaced ${oldName} -> ${newNameAr} (id=${String(req.params.id)})`);
  const row = db.prepare('SELECT * FROM doctors WHERE id = ?').get(String(req.params.id)) as Record<string, unknown>;
  res.json({ doctor: mapDoctor(row), replacedFrom: oldName });
});

app.delete('/api/admin/doctors/:id', requireRole('owner', 'admin'), (req, res) => {
  db.prepare('DELETE FROM doctors WHERE id = ?').run(String(req.params.id));
  res.json({ ok: true });
});

// Hospital Wing Services
app.post(
  '/api/admin/hospital-services',
  requireRole('owner', 'admin'),
  requireFeature(db, 'human_medicine', 'hospital_wing'),
  (req, res) => {
    const b = req.body || {};
    const id = `hosp-${crypto.randomUUID().slice(0, 6)}`;
    db.prepare(`
      INSERT INTO hospital_services (id, name_ar, wing_category, unit_id, unit_name_ar, price_egp, duration_minutes, notes_ar, is_active)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)
    `).run(
      id,
      String(b.nameAr || 'خدمة مستشفى جديدة'),
      String(b.wingCategory || 'الأقسام الداخلية'),
      String(b.unitId || 'hosp-room-101'),
      String(b.unitNameAr || 'القسم الداخلي'),
      Number(b.priceEgp ?? 1200),
      Number(b.durationMinutes ?? 60),
      String(b.notesAr || '')
    );
    const row = db.prepare('SELECT * FROM hospital_services WHERE id = ?').get(id) as Record<string, unknown>;
    res.status(201).json({ hospitalService: mapHospitalService(row) });
  }
);

app.put(
  '/api/admin/hospital-services/:id',
  requireRole('owner', 'admin'),
  requireFeature(db, 'human_medicine', 'hospital_wing'),
  (req, res) => {
    const cur = db.prepare('SELECT * FROM hospital_services WHERE id = ?').get(String(req.params.id)) as
      | Record<string, unknown>
      | undefined;
    if (!cur) {
      res.status(404).json({ error: 'NOT_FOUND', message: 'الخدمة غير موجودة.' });
      return;
    }
    const b = req.body || {};
    db.prepare(`
      UPDATE hospital_services SET name_ar = ?, wing_category = ?, unit_id = ?, unit_name_ar = ?, price_egp = ?, duration_minutes = ?, notes_ar = ?, is_active = ?
      WHERE id = ?
    `).run(
      String(b.nameAr ?? cur.name_ar),
      String(b.wingCategory ?? cur.wing_category),
      String(b.unitId ?? cur.unit_id),
      String(b.unitNameAr ?? cur.unit_name_ar),
      Number(b.priceEgp ?? cur.price_egp),
      Number(b.durationMinutes ?? cur.duration_minutes),
      String(b.notesAr ?? cur.notes_ar),
      b.isActive !== undefined ? (b.isActive ? 1 : 0) : Number(cur.is_active),
      String(req.params.id)
    );
    const row = db.prepare('SELECT * FROM hospital_services WHERE id = ?').get(String(req.params.id)) as Record<string, unknown>;
    res.json({ hospitalService: mapHospitalService(row) });
  }
);

app.delete(
  '/api/admin/hospital-services/:id',
  requireRole('owner', 'admin'),
  requireFeature(db, 'human_medicine', 'hospital_wing'),
  (req, res) => {
    db.prepare('DELETE FROM hospital_services WHERE id = ?').run(String(req.params.id));
    res.json({ ok: true });
  }
);

// Pharmacy Division
app.post(
  '/api/admin/pharmacy',
  requireRole('owner', 'admin', 'staff'),
  requireFeature(db, 'pharmacy_division'),
  (req, res) => {
    const b = req.body || {};
    const id = `ph-${crypto.randomUUID().slice(0, 6)}`;
    db.prepare(`
      INSERT INTO pharmacy_items (id, code, name_ar, category, stock_qty, price_egp, requires_prescription, expiry_date, notes_ar, is_active)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
    `).run(
      id,
      String(b.code || `MED-${Math.floor(100 + Math.random() * 899)}`),
      String(b.nameAr || 'صنف دوائي جديد'),
      String(b.category || 'أدوية'),
      Number(b.stockQty ?? 20),
      Number(b.priceEgp ?? 100),
      b.requiresPrescription ? 1 : 0,
      String(b.expiryDate || '2027-12-31'),
      String(b.notesAr || '')
    );
    const row = db.prepare('SELECT * FROM pharmacy_items WHERE id = ?').get(id) as Record<string, unknown>;
    res.status(201).json({ pharmacyItem: mapPharmacyItem(row) });
  }
);

app.put(
  '/api/admin/pharmacy/:id',
  requireRole('owner', 'admin', 'staff'),
  requireFeature(db, 'pharmacy_division'),
  (req, res) => {
    const cur = db.prepare('SELECT * FROM pharmacy_items WHERE id = ?').get(String(req.params.id)) as
      | Record<string, unknown>
      | undefined;
    if (!cur) {
      res.status(404).json({ error: 'NOT_FOUND', message: 'الصنف الدوائي غير موجود.' });
      return;
    }
    const b = req.body || {};
    db.prepare(`
      UPDATE pharmacy_items SET code = ?, name_ar = ?, category = ?, stock_qty = ?, price_egp = ?, requires_prescription = ?, expiry_date = ?, notes_ar = ?, is_active = ?
      WHERE id = ?
    `).run(
      String(b.code ?? cur.code),
      String(b.nameAr ?? cur.name_ar),
      String(b.category ?? cur.category),
      Number(b.stockQty ?? cur.stock_qty),
      Number(b.priceEgp ?? cur.price_egp),
      b.requiresPrescription !== undefined ? (b.requiresPrescription ? 1 : 0) : Number(cur.requires_prescription),
      String(b.expiryDate ?? cur.expiry_date),
      String(b.notesAr ?? cur.notes_ar),
      b.isActive !== undefined ? (b.isActive ? 1 : 0) : Number(cur.is_active),
      String(req.params.id)
    );
    const row = db.prepare('SELECT * FROM pharmacy_items WHERE id = ?').get(String(req.params.id)) as Record<string, unknown>;
    res.json({ pharmacyItem: mapPharmacyItem(row) });
  }
);

app.post(
  '/api/pharmacy/:id/dispense',
  requireRole('owner', 'admin', 'staff'),
  requireFeature(db, 'pharmacy_division'),
  (req, res) => {
    const qty = Math.max(1, Number(req.body?.quantity || 1));
    const cur = db.prepare('SELECT stock_qty FROM pharmacy_items WHERE id = ?').get(String(req.params.id)) as
      | { stock_qty: number }
      | undefined;
    if (!cur) {
      res.status(404).json({ error: 'NOT_FOUND', message: 'الصنف غير موجود.' });
      return;
    }
    if (cur.stock_qty < qty) {
      res.status(400).json({ error: 'OUT_OF_STOCK', message: 'الكمية المتاحة بالمخزن لا تكفي.' });
      return;
    }
    db.prepare('UPDATE pharmacy_items SET stock_qty = stock_qty - ? WHERE id = ?').run(qty, String(req.params.id));
    const row = db.prepare('SELECT * FROM pharmacy_items WHERE id = ?').get(String(req.params.id)) as Record<string, unknown>;
    res.json({ pharmacyItem: mapPharmacyItem(row) });
  }
);

app.delete(
  '/api/admin/pharmacy/:id',
  requireRole('owner', 'admin'),
  requireFeature(db, 'pharmacy_division'),
  (req, res) => {
    db.prepare('DELETE FROM pharmacy_items WHERE id = ?').run(String(req.params.id));
    res.json({ ok: true });
  }
);

// Staff & HR (Complete Employee + Nurse + Guard Registration with 14-digit National ID & 30 Jobs)
app.get('/api/admin/staff', requireRole('owner', 'admin', 'staff'), (_req, res) => {
  const rows = db.prepare('SELECT * FROM staff_members ORDER BY created_at DESC').all() as Array<
    Record<string, unknown>
  >;
  res.json({ staffMembers: rows.map(mapStaffMember) });
});

app.post('/api/admin/staff', requireRole('owner', 'admin'), (req: AuthenticatedRequest, res) => {
  const b = req.body || {};
  const fullName = String(b.fullName || '').trim();
  const nidCheck = normalizeNationalId(String(b.nationalId || ''));
  const phoneCheck = normalizeEgyptPhone(String(b.phone || ''));
  const division = String(b.division || 'admin');

  if (division === 'security' && !isFeatureEnabled(db, 'security_gates')) {
    res.status(403).json({ error: 'MODULE_LOCKED', feature: 'security_gates', message: 'قسم الأمن مقفول حالياً.' });
    return;
  }
  if (division === 'nursing' && !isFeatureEnabled(db, 'nursing_staff') && !isFeatureEnabled(db, 'staff_hr')) {
    res.status(403).json({ error: 'MODULE_LOCKED', feature: 'nursing_staff', message: 'قسم التمريض مقفول حالياً.' });
    return;
  }

  if (fullName.length < 2) {
    res.status(400).json({ error: 'INVALID_NAME', message: 'يرجى إدخال الاسم الكامل للموظف / الممرض.' });
    return;
  }
  if (!nidCheck.valid) {
    res.status(400).json({
      error: 'INVALID_NATIONAL_ID',
      message: 'رقم البطاقة الشخصية (الرقم القومي) إلزامي ويجب أن يتكون من 14 رقماً صحيحاً.',
    });
    return;
  }
  if (!phoneCheck.valid) {
    res.status(400).json({ error: 'INVALID_EGYPT_PHONE', message: 'يرجى إدخال رقم هاتف مصري صحيح (010/011/012/015).' });
    return;
  }

  const id = `stf-${crypto.randomUUID().slice(0, 7)}`;
  const nowIso = new Date().toISOString();
  const loginEmail = String(b.loginEmail || '').trim().toLowerCase();

  if (loginEmail && String(b.loginPassword || '').length >= 6) {
    const existing = db.prepare('SELECT id FROM users WHERE lower(email) = ?').get(loginEmail);
    if (!existing) {
      db.prepare(
        'INSERT INTO users (id, full_name, email, phone, role, password_hash, is_active, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
      ).run(
        `usr-${crypto.randomUUID().slice(0, 8)}`,
        fullName,
        loginEmail,
        phoneCheck.local,
        'staff',
        hashPassword(String(b.loginPassword)),
        b.isActive !== false ? 1 : 0,
        nowIso
      );
    }
  }

  db.prepare(`
    INSERT INTO staff_members (
      id, full_name, national_id, job_title, division, department_or_gate,
      branch_id, phone, shift_hours, is_active, login_email, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    fullName,
    nidCheck.clean,
    String(b.jobTitle || 'موظف استقبال'),
    division,
    String(b.departmentOrGate || 'العيادات الخارجية'),
    String(b.branchId || 'br-maadi'),
    phoneCheck.local,
    String(b.shiftHours || 'صباحي 09:00 - 17:00'),
    b.isActive !== false ? 1 : 0,
    loginEmail,
    nowIso
  );

  logAudit(req.user!.email, 'CREATE_STAFF', `Added ${fullName} (${String(b.jobTitle)})`);
  const row = db.prepare('SELECT * FROM staff_members WHERE id = ?').get(id) as Record<string, unknown>;
  res.status(201).json({ staffMember: mapStaffMember(row) });
});

app.put('/api/admin/staff/:id', requireRole('owner', 'admin'), (req, res) => {
  const cur = db.prepare('SELECT * FROM staff_members WHERE id = ?').get(String(req.params.id)) as
    | Record<string, unknown>
    | undefined;
  if (!cur) {
    res.status(404).json({ error: 'NOT_FOUND', message: 'الموظف غير موجود.' });
    return;
  }
  const b = req.body || {};
  const nidCheck = normalizeNationalId(String(b.nationalId ?? cur.national_id));
  const phoneCheck = normalizeEgyptPhone(String(b.phone ?? cur.phone));
  if (!nidCheck.valid) {
    res.status(400).json({ error: 'INVALID_NATIONAL_ID', message: 'رقم البطاقة الشخصية يجب أن يكون 14 رقماً.' });
    return;
  }
  if (!phoneCheck.valid) {
    res.status(400).json({ error: 'INVALID_EGYPT_PHONE', message: 'رقم الهاتف المصري غير صحيح.' });
    return;
  }
  db.prepare(`
    UPDATE staff_members SET
      full_name = ?, national_id = ?, job_title = ?, division = ?, department_or_gate = ?,
      branch_id = ?, phone = ?, shift_hours = ?, is_active = ?, login_email = ?
    WHERE id = ?
  `).run(
    String(b.fullName ?? cur.full_name).trim(),
    nidCheck.clean,
    String(b.jobTitle ?? cur.job_title),
    String(b.division ?? cur.division),
    String(b.departmentOrGate ?? cur.department_or_gate),
    String(b.branchId ?? cur.branch_id),
    phoneCheck.local,
    String(b.shiftHours ?? cur.shift_hours),
    b.isActive !== undefined ? (b.isActive ? 1 : 0) : Number(cur.is_active),
    String(b.loginEmail ?? cur.login_email),
    String(req.params.id)
  );
  const row = db.prepare('SELECT * FROM staff_members WHERE id = ?').get(String(req.params.id)) as Record<string, unknown>;
  res.json({ staffMember: mapStaffMember(row) });
});

app.delete('/api/admin/staff/:id', requireRole('owner', 'admin'), (req, res) => {
  db.prepare('DELETE FROM staff_members WHERE id = ?').run(String(req.params.id));
  res.json({ ok: true });
});

// Security & Gates Logs
app.get('/api/security/logs', requireFeature(db, 'security_gates'), (_req, res) => {
  const rows = db
    .prepare('SELECT * FROM security_gate_logs ORDER BY created_at DESC')
    .all() as Array<Record<string, unknown>>;
  res.json({ securityLogs: rows.map(mapSecurityLog) });
});

app.post('/api/security/logs', requireRole('owner', 'admin', 'staff'), requireFeature(db, 'security_gates'), (req, res) => {
  const b = req.body || {};
  const id = `sec-${crypto.randomUUID().slice(0, 6)}`;
  const nowIso = new Date().toISOString();
  db.prepare(
    'INSERT INTO security_gate_logs (id, gate_name, guard_name, visitor_or_plate, log_type, notes, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
  ).run(
    id,
    String(b.gateName || 'البوابة الرئيسية (بوابة 1)'),
    String(b.guardName || 'فرد الأمن المناوب'),
    String(b.visitorOrPlate || ''),
    String(b.logType || 'دخول'),
    String(b.notes || ''),
    nowIso
  );
  const row = db.prepare('SELECT * FROM security_gate_logs WHERE id = ?').get(id) as Record<string, unknown>;
  res.status(201).json({ securityLog: mapSecurityLog(row) });
});

app.delete('/api/security/logs/:id', requireRole('owner', 'admin'), requireFeature(db, 'security_gates'), (req, res) => {
  db.prepare('DELETE FROM security_gate_logs WHERE id = ?').run(String(req.params.id));
  res.json({ ok: true });
});

// Nursing & Technicians (legacy compatibility + synced view)
app.post('/api/admin/nursing', requireRole('owner', 'admin'), requireFeature(db, 'nursing_staff'), (req, res) => {
  const b = req.body || {};
  const id = `nur-${crypto.randomUUID().slice(0, 6)}`;
  db.prepare(`
    INSERT INTO nursing_staff (id, name_ar, role_title, department_name, branch_id, phone, shift_hours, is_active)
    VALUES (?, ?, ?, ?, ?, ?, ?, 1)
  `).run(
    id,
    String(b.nameAr || 'ممرض/فني جديد'),
    String(b.roleTitle || 'تمريض عيادات'),
    String(b.departmentName || 'العيادات الخارجية'),
    String(b.branchId || 'br-maadi'),
    String(b.phone || '01022334455'),
    String(b.shiftHours || 'صباحي 09:00 - 17:00')
  );
  const row = db.prepare('SELECT * FROM nursing_staff WHERE id = ?').get(id) as Record<string, unknown>;
  res.status(201).json({ nurse: mapNurse(row) });
});

app.put('/api/admin/nursing/:id', requireRole('owner', 'admin'), requireFeature(db, 'nursing_staff'), (req, res) => {
  const cur = db.prepare('SELECT * FROM nursing_staff WHERE id = ?').get(String(req.params.id)) as Record<string, unknown> | undefined;
  if (!cur) {
    res.status(404).json({ error: 'NOT_FOUND', message: 'العضو التمريضي غير موجود.' });
    return;
  }
  const b = req.body || {};
  db.prepare(`
    UPDATE nursing_staff SET name_ar = ?, role_title = ?, department_name = ?, branch_id = ?, phone = ?, shift_hours = ?, is_active = ?
    WHERE id = ?
  `).run(
    String(b.nameAr ?? cur.name_ar),
    String(b.roleTitle ?? cur.role_title),
    String(b.departmentName ?? cur.department_name),
    String(b.branchId ?? cur.branch_id),
    String(b.phone ?? cur.phone),
    String(b.shiftHours ?? cur.shift_hours),
    b.isActive !== undefined ? (b.isActive ? 1 : 0) : Number(cur.is_active),
    String(req.params.id)
  );
  const row = db.prepare('SELECT * FROM nursing_staff WHERE id = ?').get(String(req.params.id)) as Record<string, unknown>;
  res.json({ nurse: mapNurse(row) });
});

app.delete('/api/admin/nursing/:id', requireRole('owner', 'admin'), requireFeature(db, 'nursing_staff'), (req, res) => {
  db.prepare('DELETE FROM nursing_staff WHERE id = ?').run(String(req.params.id));
  res.json({ ok: true });
});

// Lab Tests
app.post(
  '/api/admin/lab-tests',
  requireRole('owner', 'admin'),
  requireFeature(db, 'human_medicine', 'medical_lab'),
  (req, res) => {
    const b = req.body || {};
    const id = `lab-${crypto.randomUUID().slice(0, 6)}`;
    db.prepare(`
      INSERT INTO lab_tests (
        id, code, name_ar, category, price_egp, duration_minutes,
        sample_type, preparation_ar, turnaround_hours, is_package, is_active
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
    `).run(
      id,
      String(b.code || `LAB-${Math.floor(100 + Math.random() * 899)}`),
      String(b.nameAr || 'تحليل طبي جديد'),
      String(b.category || 'تحاليل دم ووظائف'),
      Number(b.priceEgp ?? 250),
      Number(b.durationMinutes ?? 15),
      String(b.sampleType || 'دم وريدي'),
      String(b.preparationAr || 'لا يشترط الصيام'),
      Number(b.turnaroundHours ?? 4),
      b.isPackage ? 1 : 0
    );
    const row = db.prepare('SELECT * FROM lab_tests WHERE id = ?').get(id) as Record<string, unknown>;
    res.status(201).json({ labTest: mapLab(row) });
  }
);

app.put(
  '/api/admin/lab-tests/:id',
  requireRole('owner', 'admin'),
  requireFeature(db, 'human_medicine', 'medical_lab'),
  (req, res) => {
    const cur = db.prepare('SELECT * FROM lab_tests WHERE id = ?').get(String(req.params.id)) as Record<string, unknown> | undefined;
    if (!cur) {
      res.status(404).json({ error: 'NOT_FOUND', message: 'التحليل غير موجود.' });
      return;
    }
    const b = req.body || {};
    db.prepare(`
      UPDATE lab_tests SET
        code = ?, name_ar = ?, category = ?, price_egp = ?, duration_minutes = ?,
        sample_type = ?, preparation_ar = ?, turnaround_hours = ?, is_package = ?, is_active = ?
      WHERE id = ?
    `).run(
      String(b.code ?? cur.code),
      String(b.nameAr ?? cur.name_ar),
      String(b.category ?? cur.category),
      Number(b.priceEgp ?? cur.price_egp),
      Number(b.durationMinutes ?? cur.duration_minutes),
      String(b.sampleType ?? cur.sample_type),
      String(b.preparationAr ?? cur.preparation_ar),
      Number(b.turnaroundHours ?? cur.turnaround_hours),
      b.isPackage !== undefined ? (b.isPackage ? 1 : 0) : Number(cur.is_package),
      b.isActive !== undefined ? (b.isActive ? 1 : 0) : Number(cur.is_active),
      String(req.params.id)
    );
    const row = db.prepare('SELECT * FROM lab_tests WHERE id = ?').get(String(req.params.id)) as Record<string, unknown>;
    res.json({ labTest: mapLab(row) });
  }
);

app.delete(
  '/api/admin/lab-tests/:id',
  requireRole('owner', 'admin'),
  requireFeature(db, 'human_medicine', 'medical_lab'),
  (req, res) => {
    db.prepare('DELETE FROM lab_tests WHERE id = ?').run(String(req.params.id));
    res.json({ ok: true });
  }
);

// Radiology Exams
app.post(
  '/api/admin/radiology',
  requireRole('owner', 'admin'),
  requireFeature(db, 'human_medicine', 'radiology_imaging'),
  (req, res) => {
    const b = req.body || {};
    const id = `rad-${crypto.randomUUID().slice(0, 6)}`;
    db.prepare(`
      INSERT INTO radiology_exams (
        id, code, name_ar, tier, device_id, device_name_ar,
        price_egp, duration_minutes, requires_contrast, preparation_ar, is_active
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
    `).run(
      id,
      String(b.code || `RAD-${Math.floor(100 + Math.random() * 899)}`),
      String(b.nameAr || 'فحص أشعة جديد'),
      String(b.tier || 'أشعة عادية X-Ray'),
      String(b.deviceId || 'dev-xray-1'),
      String(b.deviceNameAr || 'جهاز الأشعة الرقمية DR-1'),
      Number(b.priceEgp ?? 450),
      Number(b.durationMinutes ?? 20),
      b.requiresContrast ? 1 : 0,
      String(b.preparationAr || 'لا توجد تحضيرات خاصة')
    );
    const row = db.prepare('SELECT * FROM radiology_exams WHERE id = ?').get(id) as Record<string, unknown>;
    res.status(201).json({ radiologyExam: mapRadiology(row) });
  }
);

app.put(
  '/api/admin/radiology/:id',
  requireRole('owner', 'admin'),
  requireFeature(db, 'human_medicine', 'radiology_imaging'),
  (req, res) => {
    const cur = db.prepare('SELECT * FROM radiology_exams WHERE id = ?').get(String(req.params.id)) as Record<string, unknown> | undefined;
    if (!cur) {
      res.status(404).json({ error: 'NOT_FOUND', message: 'فحص الأشعة غير موجود.' });
      return;
    }
    const b = req.body || {};
    db.prepare(`
      UPDATE radiology_exams SET
        code = ?, name_ar = ?, tier = ?, device_id = ?, device_name_ar = ?,
        price_egp = ?, duration_minutes = ?, requires_contrast = ?, preparation_ar = ?, is_active = ?
      WHERE id = ?
    `).run(
      String(b.code ?? cur.code),
      String(b.nameAr ?? cur.name_ar),
      String(b.tier ?? cur.tier),
      String(b.deviceId ?? cur.device_id),
      String(b.deviceNameAr ?? cur.device_name_ar),
      Number(b.priceEgp ?? cur.price_egp),
      Number(b.durationMinutes ?? cur.duration_minutes),
      b.requiresContrast !== undefined ? (b.requiresContrast ? 1 : 0) : Number(cur.requires_contrast),
      String(b.preparationAr ?? cur.preparation_ar),
      b.isActive !== undefined ? (b.isActive ? 1 : 0) : Number(cur.is_active),
      String(req.params.id)
    );
    const row = db.prepare('SELECT * FROM radiology_exams WHERE id = ?').get(String(req.params.id)) as Record<string, unknown>;
    res.json({ radiologyExam: mapRadiology(row) });
  }
);

app.delete(
  '/api/admin/radiology/:id',
  requireRole('owner', 'admin'),
  requireFeature(db, 'human_medicine', 'radiology_imaging'),
  (req, res) => {
    db.prepare('DELETE FROM radiology_exams WHERE id = ?').run(String(req.params.id));
    res.json({ ok: true });
  }
);

// Dialysis & Specialized Care
app.post(
  '/api/admin/dialysis',
  requireRole('owner', 'admin'),
  requireFeature(db, 'human_medicine', 'dialysis_specialized'),
  (req, res) => {
    const b = req.body || {};
    const id = `dia-${crypto.randomUUID().slice(0, 6)}`;
    db.prepare(`
      INSERT INTO dialysis_services (
        id, name_ar, unit_id, unit_name_ar, category, price_egp, duration_minutes, notes_ar, is_active
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)
    `).run(
      id,
      String(b.nameAr || 'خدمة غسيل / رعاية متخصصة'),
      String(b.unitId || 'dial-chair-1'),
      String(b.unitNameAr || 'وحدة الغسيل — سرير 1'),
      String(b.category || 'غسيل كلوي'),
      Number(b.priceEgp ?? 1100),
      Number(b.durationMinutes ?? 240),
      String(b.notesAr || '')
    );
    const row = db.prepare('SELECT * FROM dialysis_services WHERE id = ?').get(id) as Record<string, unknown>;
    res.status(201).json({ dialysisService: mapDialysis(row) });
  }
);

app.put(
  '/api/admin/dialysis/:id',
  requireRole('owner', 'admin'),
  requireFeature(db, 'human_medicine', 'dialysis_specialized'),
  (req, res) => {
    const cur = db.prepare('SELECT * FROM dialysis_services WHERE id = ?').get(String(req.params.id)) as Record<string, unknown> | undefined;
    if (!cur) {
      res.status(404).json({ error: 'NOT_FOUND', message: 'الخدمة غير موجودة.' });
      return;
    }
    const b = req.body || {};
    db.prepare(`
      UPDATE dialysis_services SET
        name_ar = ?, unit_id = ?, unit_name_ar = ?, category = ?, price_egp = ?, duration_minutes = ?, notes_ar = ?, is_active = ?
      WHERE id = ?
    `).run(
      String(b.nameAr ?? cur.name_ar),
      String(b.unitId ?? cur.unit_id),
      String(b.unitNameAr ?? cur.unit_name_ar),
      String(b.category ?? cur.category),
      Number(b.priceEgp ?? cur.price_egp),
      Number(b.durationMinutes ?? cur.duration_minutes),
      String(b.notesAr ?? cur.notes_ar),
      b.isActive !== undefined ? (b.isActive ? 1 : 0) : Number(cur.is_active),
      String(req.params.id)
    );
    const row = db.prepare('SELECT * FROM dialysis_services WHERE id = ?').get(String(req.params.id)) as Record<string, unknown>;
    res.json({ dialysisService: mapDialysis(row) });
  }
);

app.delete(
  '/api/admin/dialysis/:id',
  requireRole('owner', 'admin'),
  requireFeature(db, 'human_medicine', 'dialysis_specialized'),
  (req, res) => {
    db.prepare('DELETE FROM dialysis_services WHERE id = ?').run(String(req.params.id));
    res.json({ ok: true });
  }
);

// Veterinary Services
app.post('/api/admin/vet-services', requireRole('owner', 'admin'), requireFeature(db, 'veterinary_clinic'), (req, res) => {
  const b = req.body || {};
  const id = `vet-${crypto.randomUUID().slice(0, 6)}`;
  db.prepare(`
    INSERT INTO vet_services (
      id, name_ar, category, room_id, room_name_ar, price_egp, duration_minutes, notes_ar, is_active
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)
  `).run(
    id,
    String(b.nameAr || 'خدمة بيطرية جديدة'),
    String(b.category || 'كشف بيطري'),
    String(b.roomId || 'vet-room-1'),
    String(b.roomNameAr || 'عيادة الكشف البيطري 1'),
    Number(b.priceEgp ?? 300),
    Number(b.durationMinutes ?? 30),
    String(b.notesAr || '')
  );
  const row = db.prepare('SELECT * FROM vet_services WHERE id = ?').get(id) as Record<string, unknown>;
  res.status(201).json({ vetService: mapVet(row) });
});

app.put('/api/admin/vet-services/:id', requireRole('owner', 'admin'), requireFeature(db, 'veterinary_clinic'), (req, res) => {
  const cur = db.prepare('SELECT * FROM vet_services WHERE id = ?').get(String(req.params.id)) as Record<string, unknown> | undefined;
  if (!cur) {
    res.status(404).json({ error: 'NOT_FOUND', message: 'الخدمة البيطرية غير موجودة.' });
    return;
  }
  const b = req.body || {};
  db.prepare(`
    UPDATE vet_services SET
      name_ar = ?, category = ?, room_id = ?, room_name_ar = ?, price_egp = ?, duration_minutes = ?, notes_ar = ?, is_active = ?
    WHERE id = ?
  `).run(
    String(b.nameAr ?? cur.name_ar),
    String(b.category ?? cur.category),
    String(b.roomId ?? cur.room_id),
    String(b.roomNameAr ?? cur.room_name_ar),
    Number(b.priceEgp ?? cur.price_egp),
    Number(b.durationMinutes ?? cur.duration_minutes),
    String(b.notesAr ?? cur.notes_ar),
    b.isActive !== undefined ? (b.isActive ? 1 : 0) : Number(cur.is_active),
    String(req.params.id)
  );
  const row = db.prepare('SELECT * FROM vet_services WHERE id = ?').get(String(req.params.id)) as Record<string, unknown>;
  res.json({ vetService: mapVet(row) });
});

app.delete('/api/admin/vet-services/:id', requireRole('owner', 'admin'), requireFeature(db, 'veterinary_clinic'), (req, res) => {
  db.prepare('DELETE FROM vet_services WHERE id = ?').run(String(req.params.id));
  res.json({ ok: true });
});

// ================= SLOTS, BOOKINGS & REPORTS =================
app.get('/api/slots', (req, res) => {
  const resourceKey = String(req.query.resourceKey || '').trim();
  const date = String(req.query.date || '').trim();
  const durationMinutes = Number(req.query.durationMinutes || 20);
  const openTime = typeof req.query.openTime === 'string' ? req.query.openTime : '09:00';
  const closeTime = typeof req.query.closeTime === 'string' ? req.query.closeTime : '22:00';

  if (!resourceKey || !date) {
    res.status(400).json({ error: 'MISSING_PARAMS', message: 'يرجى تحديد المورد والتاريخ.' });
    return;
  }
  const slots = getAvailableSlots(db, { resourceKey, date, durationMinutes, openTime, closeTime });
  res.json({ slots });
});

app.post('/api/bookings', (req: AuthenticatedRequest, res) => {
  try {
    const result = createUnifiedBooking(db, {
      userId: req.user?.sub || null,
      patientName: String(req.body?.patientName || ''),
      patientPhone: String(req.body?.patientPhone || ''),
      petInfo: String(req.body?.petInfo || ''),
      branchId: String(req.body?.branchId || 'br-maadi'),
      discountEgp: Number(req.body?.discountEgp || 0),
      notes: String(req.body?.notes || ''),
      items: Array.isArray(req.body?.items) ? req.body.items : [],
    });
    res.status(201).json(result);
  } catch (err) {
    if (err instanceof BookingError) {
      res.status(err.status).json({ error: err.code, message: err.message, details: err.details });
      return;
    }
    throw err;
  }
});

app.get('/api/bookings', requireAuth, (req: AuthenticatedRequest, res) => {
  const status = typeof req.query.status === 'string' ? req.query.status : undefined;
  const branchId = typeof req.query.branchId === 'string' ? req.query.branchId : undefined;

  const userId = req.user!.role === 'patient' ? req.user!.sub : undefined;
  const bookings = listBookingsWithItems(db, { userId, status, branchId });
  res.json({ bookings });
});

app.patch('/api/bookings/:id/status', requireRole('owner', 'admin', 'staff'), (req, res) => {
  const status = String(req.body?.status || '');
  if (!['pending', 'confirmed', 'completed', 'cancelled'].includes(status)) {
    res.status(400).json({ error: 'INVALID_STATUS', message: 'حالة الحجز غير صالحة.' });
    return;
  }
  const existing = db.prepare('SELECT id FROM bookings WHERE id = ?').get(String(req.params.id));
  if (!existing) {
    res.status(404).json({ error: 'NOT_FOUND', message: 'الحجز غير موجود.' });
    return;
  }
  db.prepare('UPDATE bookings SET status = ? WHERE id = ?').run(status, String(req.params.id));
  res.json({ ok: true, status });
});

app.get(
  '/api/reports/summary',
  requireRole('owner', 'admin', 'staff'),
  requireFeature(db, 'reports_a4_print'),
  (req, res) => {
    const branchId = typeof req.query.branchId === 'string' && req.query.branchId !== 'all' ? req.query.branchId : undefined;
    const bookings = listBookingsWithItems(db, { branchId });

    const activeBookings = bookings.filter((b) => b.status !== 'cancelled');
    const totalRevenueEgp = activeBookings.reduce((s, b) => s + b.totalEgp, 0);
    const byCategory: Record<string, { count: number; revenueEgp: number }> = {};

    for (const b of activeBookings) {
      for (const item of b.items) {
        if (!byCategory[item.category]) {
          byCategory[item.category] = { count: 0, revenueEgp: 0 };
        }
        byCategory[item.category].count += 1;
        byCategory[item.category].revenueEgp += item.priceEgp;
      }
    }

    res.json({
      totalBookings: bookings.length,
      confirmedCount: bookings.filter((b) => b.status === 'confirmed').length,
      completedCount: bookings.filter((b) => b.status === 'completed').length,
      pendingCount: bookings.filter((b) => b.status === 'pending').length,
      cancelledCount: bookings.filter((b) => b.status === 'cancelled').length,
      totalRevenueEgp,
      byCategory,
      bookings,
    });
  }
);

app.listen(PORT, () => {
  console.log(`MedicalPlus Pro API server v1.1.0 running on http://localhost:${PORT}`);
});
