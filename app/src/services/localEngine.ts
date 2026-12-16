import {
  ALL_FEATURE_KEYS,
  BUNDLE_PRESETS,
  createInitialSeedState,
  formatArabicTime12h,
  getArabicDayName,
  type LocalDatabaseState,
} from './seedData';
import type {
  Booking,
  BookingItem,
  BookingStatus,
  BootstrapData,
  Branch,
  BundlePresetId,
  CartItem,
  DialysisService,
  Doctor,
  FacilityConfig,
  FeatureFlagsMap,
  FeatureKey,
  HospitalService,
  LabTest,
  NurseTech,
  PharmacyItem,
  RadiologyExam,
  ReportsSummary,
  SecurityGateLog,
  ServiceCategoryType,
  SlotInfo,
  Specialty,
  StaffMember,
  UserAccount,
  UserRole,
  VetService,
} from '../types';

const STORAGE_KEY = 'medicalplus_pro_v2_state';
const SESSION_KEY = 'medicalplus_pro_v2_user_id';
const OWNER_MASTER_PW = 'MP-OWNER-MASTER-2026#';

function loadState(): LocalDatabaseState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const init = createInitialSeedState();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(init));
      return init;
    }
    const parsed = JSON.parse(raw) as LocalDatabaseState;
    // Ensure all 15 feature keys exist if migrating
    for (const k of ALL_FEATURE_KEYS) {
      if (typeof parsed.featureFlags[k] !== 'boolean') parsed.featureFlags[k] = true;
    }
    return parsed;
  } catch {
    const init = createInitialSeedState();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(init));
    return init;
  }
}

function saveState(state: LocalDatabaseState): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function normalizeEgyptPhone(raw: string): { valid: boolean; local: string; whatsapp: string } {
  const digits = raw.replace(/\D/g, '');
  let local = digits;
  if (digits.startsWith('201') && digits.length === 12) local = '0' + digits.slice(2);
  else if (digits.startsWith('00201') && digits.length === 14) local = '0' + digits.slice(4);
  const valid = /^01[0125]\d{8}$/.test(local);
  return { valid, local, whatsapp: valid ? `2${local}` : '' };
}

export function normalizeNationalId(raw: string): { valid: boolean; clean: string } {
  const clean = raw.replace(/\D/g, '');
  return { valid: /^\d{14}$/.test(clean), clean };
}

function getCairoParts(date = new Date()): { dateStr: string; minutes: number } {
  const fmt = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Cairo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  const map: Record<string, string> = {};
  for (const p of fmt.formatToParts(date)) map[p.type] = p.value;
  const h = Number(map.hour === '24' ? '0' : map.hour);
  const m = Number(map.minute);
  return { dateStr: `${map.year}-${map.month}-${map.day}`, minutes: h * 60 + m };
}

function parseMinutes(t: string): number {
  const m = /^(\d{2}):(\d{2})$/.exec(t.trim());
  if (!m) return -1;
  const hh = Number(m[1]);
  const mm = Number(m[2]);
  if (hh < 0 || hh > 23 || mm < 0 || mm > 59) return -1;
  return hh * 60 + mm;
}

function formatMin(min: number): string {
  return `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;
}

const CAT_FEATURES: Record<ServiceCategoryType, FeatureKey[]> = {
  hospital: ['human_medicine', 'hospital_wing'],
  clinic: ['human_medicine', 'clinics_consultations'],
  lab: ['human_medicine', 'medical_lab'],
  radiology: ['human_medicine', 'radiology_imaging'],
  dialysis: ['human_medicine', 'dialysis_specialized'],
  pharmacy: ['pharmacy_division'],
  vet: ['veterinary_clinic'],
};

function sanitizeUser(u: LocalDatabaseState['users'][number]): UserAccount {
  return {
    id: u.id,
    fullName: u.fullName,
    email: u.email,
    phone: u.phone,
    role: u.role,
    isActive: u.isActive,
    createdAt: u.createdAt,
  };
}

export const localEngine = {
  resetDemo(): BootstrapData {
    const fresh = createInitialSeedState();
    saveState(fresh);
    return this.getBootstrap();
  },

  wipeDemoData(confirmWipe: string): void {
    if (confirmWipe !== 'WIPE_ALL_DEMO_DATA') {
      throw new Error('يرجى تأكيد مسح جميع البيانات التجريبية وتصفير السجلات.');
    }
    const s = loadState();
    s.bookings = [];
    s.doctors = [];
    s.nursingStaff = [];
    s.hospitalServices = [];
    s.pharmacyItems = [];
    s.staffMembers = [];
    s.securityLogs = [];
    s.labTests = [];
    s.radiologyExams = [];
    s.dialysisServices = [];
    s.vetServices = [];
    s.users = s.users.filter((u) => u.role === 'owner' || u.role === 'admin');
    saveState(s);
  },

  restoreDemoData(): void {
    const s = loadState();
    const seed = createInitialSeedState();
    // Preserve current feature flags & facility config while restoring demo operational records
    s.doctors = seed.doctors;
    s.nursingStaff = seed.nursingStaff;
    s.hospitalServices = seed.hospitalServices;
    s.pharmacyItems = seed.pharmacyItems;
    s.staffMembers = seed.staffMembers;
    s.securityLogs = seed.securityLogs;
    s.labTests = seed.labTests;
    s.radiologyExams = seed.radiologyExams;
    s.dialysisServices = seed.dialysisServices;
    s.vetServices = seed.vetServices;
    s.bookings = seed.bookings;
    for (const su of seed.users) {
      if (!s.users.some((u) => u.email.toLowerCase() === su.email.toLowerCase())) {
        s.users.push(su);
      }
    }
    saveState(s);
  },

  getCurrentUser(): UserAccount | null {
    const uid = localStorage.getItem(SESSION_KEY);
    if (!uid) return null;
    const state = loadState();
    const u = state.users.find((x) => x.id === uid && x.isActive);
    return u ? sanitizeUser(u) : null;
  },

  getBootstrap(): BootstrapData {
    const s = loadState();
    const flags = s.featureFlags;
    const humanOn = flags.human_medicine;
    const vetOn = flags.veterinary_clinic;

    const branches = flags.multi_branch ? s.branches : s.branches.slice(0, 1);
    const specialties = s.specialties.filter(
      (sp) => (sp.sector === 'human' && humanOn) || (sp.sector === 'vet' && vetOn)
    );

    let doctors = s.doctors.filter(
      (d) => (d.sector === 'human' && humanOn && flags.clinics_consultations) || (d.sector === 'vet' && vetOn)
    );
    if (!flags.multi_doctor && doctors.length > 1) doctors = doctors.slice(0, 1);

    const staffMembers =
      flags.staff_hr || flags.nursing_staff || flags.security_gates
        ? s.staffMembers.filter((st) => {
            if (st.division === 'security') return flags.security_gates;
            if (st.division === 'nursing') return flags.nursing_staff || flags.staff_hr;
            if (st.division === 'pharmacy') return flags.pharmacy_division || flags.staff_hr;
            return flags.staff_hr;
          })
        : [];

    return {
      facility: s.facility,
      featureFlags: flags,
      presets: BUNDLE_PRESETS,
      branches,
      specialties,
      doctors,
      nursingStaff: flags.nursing_staff ? s.nursingStaff : [],
      hospitalServices: humanOn && flags.hospital_wing ? s.hospitalServices : [],
      pharmacyItems: flags.pharmacy_division ? s.pharmacyItems : [],
      staffMembers,
      securityLogs: flags.security_gates ? s.securityLogs : [],
      labTests: humanOn && flags.medical_lab ? s.labTests : [],
      radiologyExams: humanOn && flags.radiology_imaging ? s.radiologyExams : [],
      dialysisServices: humanOn && flags.dialysis_specialized ? s.dialysisServices : [],
      vetServices: vetOn ? s.vetServices : [],
      user: this.getCurrentUser(),
    };
  },

  login(email: string, password: string): { user: UserAccount; token: string } {
    const s = loadState();
    const clean = email.trim().toLowerCase();
    const u = s.users.find((x) => x.email.toLowerCase() === clean && x.password === password);
    if (!u) throw new Error('بيانات الدخول غير صحيحة.');
    if (!u.isActive) throw new Error('هذا الحساب موقوف مؤقتاً.');
    if (!s.featureFlags.accounts_auth && u.role !== 'owner' && u.role !== 'admin') {
      throw new Error('تسجيل دخول المرضى والطاقم مقفول حالياً من قِبل المالك.');
    }
    localStorage.setItem(SESSION_KEY, u.id);
    return { user: sanitizeUser(u), token: `local-${u.id}` };
  },

  register(payload: {
    fullName: string;
    email: string;
    phone: string;
    password: string;
    accountType?: 'patient' | 'staff';
    nationalId?: string;
    jobTitle?: StaffMember['jobTitle'];
    division?: StaffMember['division'];
    departmentOrGate?: string;
    branchId?: string;
    shiftHours?: string;
  }): { user: UserAccount; token: string } {
    const s = loadState();
    if (!s.featureFlags.accounts_auth) {
      throw new Error('إنشاء الحسابات مقفول حالياً من قِبل المالك.');
    }
    const phone = normalizeEgyptPhone(payload.phone);
    if (!phone.valid) throw new Error('يرجى إدخال رقم هاتف مصري صحيح (010/011/012/015).');
    if (payload.fullName.trim().length < 2) throw new Error('يرجى إدخال الاسم الكامل.');
    if (payload.password.length < 6) throw new Error('كلمة المرور يجب أن لا تقل عن 6 أحرف.');

    const accountType = payload.accountType === 'staff' ? 'staff' : 'patient';
    let nidClean = '';
    if (accountType === 'staff') {
      const nid = normalizeNationalId(payload.nationalId || '');
      if (!nid.valid) throw new Error('رقم البطاقة الشخصية (الرقم القومي) يجب أن يكون 14 رقماً.');
      nidClean = nid.clean;
    }

    const cleanEmail = payload.email.trim().toLowerCase();
    if (s.users.some((x) => x.email.toLowerCase() === cleanEmail)) {
      throw new Error('هذا البريد الإلكتروني مسجل بالفعل.');
    }
    const nowIso = new Date().toISOString();
    const role: UserRole = accountType === 'staff' ? 'staff' : 'patient';
    const rec = {
      id: `usr-${Math.random().toString(36).slice(2, 9)}`,
      fullName: payload.fullName.trim(),
      email: cleanEmail,
      phone: phone.local,
      role,
      password: payload.password,
      isActive: true,
      createdAt: nowIso,
    };
    s.users.unshift(rec);

    if (accountType === 'staff') {
      s.staffMembers.unshift({
        id: `stf-${Math.random().toString(36).slice(2, 8)}`,
        fullName: payload.fullName.trim(),
        nationalId: nidClean,
        jobTitle: payload.jobTitle || 'موظف استقبال',
        division: payload.division || 'admin',
        departmentOrGate: payload.departmentOrGate || 'الإدارة والاستقبال',
        branchId: payload.branchId || s.branches[0]?.id || 'br-maadi',
        phone: phone.local,
        shiftHours: payload.shiftHours || 'صباحي 09:00 - 17:00',
        isActive: true,
        loginEmail: cleanEmail,
        createdAt: nowIso,
      });
    }

    saveState(s);
    localStorage.setItem(SESSION_KEY, rec.id);
    return { user: sanitizeUser(rec), token: `local-${rec.id}` };
  },

  logout(): void {
    localStorage.removeItem(SESSION_KEY);
  },

  changePassword(currentPassword: string, newPassword: string): void {
    const uid = localStorage.getItem(SESSION_KEY);
    if (!uid) throw new Error('يرجى تسجيل الدخول أولاً.');
    const s = loadState();
    const u = s.users.find((x) => x.id === uid);
    if (!u || u.password !== currentPassword) throw new Error('كلمة المرور الحالية غير صحيحة.');
    if (newPassword.length < 6) throw new Error('كلمة المرور الجديدة يجب أن لا تقل عن 6 أحرف.');
    u.password = newPassword;
    saveState(s);
  },

  listUsers(): UserAccount[] {
    const s = loadState();
    return s.users.map(sanitizeUser);
  },

  createUser(payload: { fullName: string; email: string; phone: string; role: UserRole; password: string }): UserAccount {
    const s = loadState();
    const phone = normalizeEgyptPhone(payload.phone);
    if (!phone.valid) throw new Error('رقم الهاتف المصري غير صحيح.');
    const cleanEmail = payload.email.trim().toLowerCase();
    if (s.users.some((x) => x.email.toLowerCase() === cleanEmail)) {
      throw new Error('البريد الإلكتروني مسجل مسبقاً.');
    }
    const rec = {
      id: `usr-${Math.random().toString(36).slice(2, 9)}`,
      fullName: payload.fullName.trim(),
      email: cleanEmail,
      phone: phone.local,
      role: payload.role,
      password: payload.password,
      isActive: true,
      createdAt: new Date().toISOString(),
    };
    s.users.unshift(rec);
    saveState(s);
    return sanitizeUser(rec);
  },

  updateUser(id: string, patch: Partial<UserAccount> & { newPassword?: string }): void {
    const s = loadState();
    const u = s.users.find((x) => x.id === id);
    if (!u) throw new Error('المستخدم غير موجود.');
    if (patch.fullName !== undefined) u.fullName = patch.fullName;
    if (patch.phone !== undefined) {
      const p = normalizeEgyptPhone(patch.phone);
      if (!p.valid) throw new Error('رقم الهاتف غير صالح.');
      u.phone = p.local;
    }
    if (patch.role !== undefined && u.role !== 'owner') u.role = patch.role;
    if (patch.isActive !== undefined && u.role !== 'owner') u.isActive = patch.isActive;
    if (patch.newPassword && patch.newPassword.length >= 6) u.password = patch.newPassword;
    saveState(s);
  },

  deleteUser(id: string): void {
    const s = loadState();
    const u = s.users.find((x) => x.id === id);
    if (u?.role === 'owner') throw new Error('لا يمكن حذف حساب المالك الرئيسي.');
    s.users = s.users.filter((x) => x.id !== id);
    saveState(s);
  },

  verifyOwnerMaster(password: string): boolean {
    return password === OWNER_MASTER_PW;
  },

  updateFeatureFlags(masterPassword: string, updates: Partial<FeatureFlagsMap>): FeatureFlagsMap {
    if (masterPassword !== OWNER_MASTER_PW) {
      throw new Error('كلمة المرور الرئيسية للمالك غير صحيحة.');
    }
    const s = loadState();
    for (const key of ALL_FEATURE_KEYS) {
      if (typeof updates[key] === 'boolean') s.featureFlags[key] = updates[key]!;
    }
    saveState(s);
    return s.featureFlags;
  },

  applyPreset(masterPassword: string, presetId: BundlePresetId): FeatureFlagsMap {
    if (masterPassword !== OWNER_MASTER_PW) {
      throw new Error('كلمة المرور الرئيسية للمالك غير صحيحة.');
    }
    const s = loadState();
    s.featureFlags = { ...BUNDLE_PRESETS[presetId].flags };
    saveState(s);
    return s.featureFlags;
  },

  updateFacility(patch: Partial<FacilityConfig>): FacilityConfig {
    const s = loadState();
    s.facility = { ...s.facility, ...patch };
    saveState(s);
    return s.facility;
  },

  saveBranch(branch: Partial<Branch> & { id?: string }): Branch {
    const s = loadState();
    if (branch.id) {
      const idx = s.branches.findIndex((b) => b.id === branch.id);
      if (idx >= 0) {
        s.branches[idx] = { ...s.branches[idx], ...branch };
        saveState(s);
        return s.branches[idx];
      }
    }
    if (!s.featureFlags.multi_branch) throw new Error('ميزة تعدد الفروع مقفولة حالياً.');
    const created: Branch = {
      id: `br-${Math.random().toString(36).slice(2, 7)}`,
      nameAr: branch.nameAr || 'فرع جديد',
      nameEn: branch.nameEn || 'New Branch',
      governorate: branch.governorate || 'القاهرة',
      address: branch.address || '',
      phone: branch.phone || '01022334455',
      whatsapp: branch.whatsapp || branch.phone || '01022334455',
      workingHours: branch.workingHours || '09:00 - 22:00',
      isActive: true,
    };
    s.branches.push(created);
    saveState(s);
    return created;
  },

  deleteBranch(id: string): void {
    const s = loadState();
    if (s.branches.length <= 1) throw new Error('يجب الإبقاء على فرع واحد على الأقل.');
    s.branches = s.branches.filter((b) => b.id !== id);
    saveState(s);
  },

  saveSpecialty(spec: Partial<Specialty> & { id?: string }): Specialty {
    const s = loadState();
    if (spec.id) {
      const idx = s.specialties.findIndex((x) => x.id === spec.id);
      if (idx >= 0) {
        s.specialties[idx] = { ...s.specialties[idx], ...spec };
        saveState(s);
        return s.specialties[idx];
      }
    }
    const created: Specialty = {
      id: `spec-${Math.random().toString(36).slice(2, 7)}`,
      nameAr: spec.nameAr || 'تخصص جديد',
      nameEn: spec.nameEn || 'New Specialty',
      sector: spec.sector || 'human',
      iconName: spec.iconName || 'Stethoscope',
      descriptionAr: spec.descriptionAr || '',
      isActive: true,
    };
    s.specialties.push(created);
    saveState(s);
    return created;
  },

  deleteSpecialty(id: string): void {
    const s = loadState();
    s.specialties = s.specialties.filter((x) => x.id !== id);
    saveState(s);
  },

  saveDoctor(doc: Partial<Doctor> & { id?: string }): Doctor {
    const s = loadState();
    if (doc.id) {
      const idx = s.doctors.findIndex((x) => x.id === doc.id);
      if (idx >= 0) {
        s.doctors[idx] = { ...s.doctors[idx], ...doc };
        saveState(s);
        return s.doctors[idx];
      }
    }
    if (!s.featureFlags.multi_doctor && s.doctors.length >= 1) {
      throw new Error('ميزة تعدد الأطباء مقفولة حالياً. يمكنك تبديل الطبيب الحالي فقط.');
    }
    const created: Doctor = {
      id: `doc-${Math.random().toString(36).slice(2, 7)}`,
      nameAr: doc.nameAr || 'د. طبيب جديد',
      titleAr: doc.titleAr || doc.rankAr || 'أخصائي',
      rankAr: doc.rankAr || 'أخصائي',
      specialtyId: doc.specialtyId || s.specialties[0]?.id || 'spec-internal',
      branchId: doc.branchId || s.branches[0]?.id || 'br-maadi',
      sector: doc.sector || 'human',
      consultationPrice: Number(doc.consultationPrice ?? 350),
      followupPrice: Number(doc.followupPrice ?? 120),
      slotDurationMinutes: Number(doc.slotDurationMinutes ?? 20),
      workStart: doc.workStart || '10:00',
      workEnd: doc.workEnd || '22:00',
      workDays: doc.workDays || 'السبت - الخميس',
      bioAr: doc.bioAr || '',
      isActive: true,
    };
    s.doctors.push(created);
    saveState(s);
    return created;
  },

  replaceDoctor(
    id: string,
    payload: {
      newNameAr: string;
      newTitleAr?: string;
      newRankAr?: Doctor['rankAr'];
      consultationPrice?: number;
      followupPrice?: number;
      bioAr?: string;
    }
  ): Doctor {
    const s = loadState();
    const d = s.doctors.find((x) => x.id === id);
    if (!d) throw new Error('الطبيب غير موجود.');
    d.nameAr = payload.newNameAr.trim();
    if (payload.newTitleAr !== undefined) d.titleAr = payload.newTitleAr;
    if (payload.newRankAr !== undefined) d.rankAr = payload.newRankAr;
    if (payload.consultationPrice !== undefined) d.consultationPrice = Number(payload.consultationPrice);
    if (payload.followupPrice !== undefined) d.followupPrice = Number(payload.followupPrice);
    if (payload.bioAr !== undefined) d.bioAr = payload.bioAr;
    saveState(s);
    return d;
  },

  deleteDoctor(id: string): void {
    const s = loadState();
    s.doctors = s.doctors.filter((x) => x.id !== id);
    saveState(s);
  },

  saveHospitalService(svc: Partial<HospitalService> & { id?: string }): HospitalService {
    const s = loadState();
    if (svc.id) {
      const idx = s.hospitalServices.findIndex((x) => x.id === svc.id);
      if (idx >= 0) {
        s.hospitalServices[idx] = { ...s.hospitalServices[idx], ...svc };
        saveState(s);
        return s.hospitalServices[idx];
      }
    }
    const created: HospitalService = {
      id: `hosp-${Math.random().toString(36).slice(2, 7)}`,
      nameAr: svc.nameAr || 'خدمة مستشفى جديدة',
      wingCategory: svc.wingCategory || 'الأقسام الداخلية',
      unitId: svc.unitId || 'hosp-room-101',
      unitNameAr: svc.unitNameAr || 'القسم الداخلي',
      priceEgp: Number(svc.priceEgp ?? 1200),
      durationMinutes: Number(svc.durationMinutes ?? 60),
      notesAr: svc.notesAr || '',
      isActive: true,
    };
    s.hospitalServices.push(created);
    saveState(s);
    return created;
  },

  deleteHospitalService(id: string): void {
    const s = loadState();
    s.hospitalServices = s.hospitalServices.filter((x) => x.id !== id);
    saveState(s);
  },

  savePharmacyItem(item: Partial<PharmacyItem> & { id?: string }): PharmacyItem {
    const s = loadState();
    if (item.id) {
      const idx = s.pharmacyItems.findIndex((x) => x.id === item.id);
      if (idx >= 0) {
        s.pharmacyItems[idx] = { ...s.pharmacyItems[idx], ...item };
        saveState(s);
        return s.pharmacyItems[idx];
      }
    }
    const created: PharmacyItem = {
      id: `ph-${Math.random().toString(36).slice(2, 7)}`,
      code: item.code || `MED-${Math.floor(100 + Math.random() * 899)}`,
      nameAr: item.nameAr || 'صنف دوائي جديد',
      category: item.category || 'أدوية',
      stockQty: Number(item.stockQty ?? 20),
      priceEgp: Number(item.priceEgp ?? 100),
      requiresPrescription: Boolean(item.requiresPrescription),
      expiryDate: item.expiryDate || '2027-12-31',
      notesAr: item.notesAr || '',
      isActive: true,
    };
    s.pharmacyItems.push(created);
    saveState(s);
    return created;
  },

  dispensePharmacyItem(id: string, quantity = 1): PharmacyItem {
    const s = loadState();
    const item = s.pharmacyItems.find((x) => x.id === id);
    if (!item) throw new Error('الصنف غير موجود.');
    if (item.stockQty < quantity) throw new Error('الكمية المتاحة بالمخزن لا تكفي.');
    item.stockQty -= quantity;
    saveState(s);
    return item;
  },

  deletePharmacyItem(id: string): void {
    const s = loadState();
    s.pharmacyItems = s.pharmacyItems.filter((x) => x.id !== id);
    saveState(s);
  },

  listStaffMembers(): StaffMember[] {
    return loadState().staffMembers;
  },

  saveStaffMember(
    member: Partial<StaffMember> & { id?: string; loginPassword?: string }
  ): StaffMember {
    const s = loadState();
    const nid = normalizeNationalId(member.nationalId || '');
    if (!nid.valid) throw new Error('رقم البطاقة الشخصية (الرقم القومي) إلزامي ويجب أن يكون 14 رقماً.');
    const phone = normalizeEgyptPhone(member.phone || '');
    if (!phone.valid) throw new Error('يرجى إدخال رقم هاتف مصري صحيح (010/011/012/015).');
    if (!(member.fullName || '').trim()) throw new Error('يرجى إدخال الاسم الكامل.');

    if (member.id) {
      const idx = s.staffMembers.findIndex((x) => x.id === member.id);
      if (idx >= 0) {
        s.staffMembers[idx] = {
          ...s.staffMembers[idx],
          ...member,
          fullName: member.fullName!.trim(),
          nationalId: nid.clean,
          phone: phone.local,
        };
        saveState(s);
        return s.staffMembers[idx];
      }
    }

    const nowIso = new Date().toISOString();
    const email = (member.loginEmail || '').trim().toLowerCase();
    if (email && (member.loginPassword || '').length >= 6) {
      if (!s.users.some((u) => u.email.toLowerCase() === email)) {
        s.users.unshift({
          id: `usr-${Math.random().toString(36).slice(2, 8)}`,
          fullName: member.fullName!.trim(),
          email,
          phone: phone.local,
          role: 'staff',
          password: member.loginPassword!,
          isActive: member.isActive !== false,
          createdAt: nowIso,
        });
      }
    }

    const created: StaffMember = {
      id: `stf-${Math.random().toString(36).slice(2, 8)}`,
      fullName: member.fullName!.trim(),
      nationalId: nid.clean,
      jobTitle: member.jobTitle || 'موظف استقبال',
      division: member.division || 'admin',
      departmentOrGate: member.departmentOrGate || 'العيادات الخارجية',
      branchId: member.branchId || s.branches[0]?.id || 'br-maadi',
      phone: phone.local,
      shiftHours: member.shiftHours || 'صباحي 09:00 - 17:00',
      isActive: member.isActive !== false,
      loginEmail: email,
      createdAt: nowIso,
    };
    s.staffMembers.unshift(created);
    saveState(s);
    return created;
  },

  deleteStaffMember(id: string): void {
    const s = loadState();
    s.staffMembers = s.staffMembers.filter((x) => x.id !== id);
    saveState(s);
  },

  addSecurityLog(log: Omit<SecurityGateLog, 'id' | 'createdAt'>): SecurityGateLog {
    const s = loadState();
    const created: SecurityGateLog = {
      id: `sec-${Math.random().toString(36).slice(2, 8)}`,
      ...log,
      createdAt: new Date().toISOString(),
    };
    s.securityLogs.unshift(created);
    saveState(s);
    return created;
  },

  deleteSecurityLog(id: string): void {
    const s = loadState();
    s.securityLogs = s.securityLogs.filter((x) => x.id !== id);
    saveState(s);
  },

  saveNurse(nurse: Partial<NurseTech> & { id?: string }): NurseTech {
    const s = loadState();
    if (nurse.id) {
      const idx = s.nursingStaff.findIndex((x) => x.id === nurse.id);
      if (idx >= 0) {
        s.nursingStaff[idx] = { ...s.nursingStaff[idx], ...nurse };
        saveState(s);
        return s.nursingStaff[idx];
      }
    }
    const created: NurseTech = {
      id: `nur-${Math.random().toString(36).slice(2, 7)}`,
      nameAr: nurse.nameAr || 'عضو تمريض جديد',
      roleTitle: nurse.roleTitle || 'تمريض عيادات',
      departmentName: nurse.departmentName || 'العيادات الخارجية',
      branchId: nurse.branchId || s.branches[0]?.id || 'br-maadi',
      phone: nurse.phone || '01022334455',
      shiftHours: nurse.shiftHours || 'صباحي 09:00 - 17:00',
      isActive: true,
    };
    s.nursingStaff.push(created);
    saveState(s);
    return created;
  },

  deleteNurse(id: string): void {
    const s = loadState();
    s.nursingStaff = s.nursingStaff.filter((x) => x.id !== id);
    saveState(s);
  },

  saveLabTest(test: Partial<LabTest> & { id?: string }): LabTest {
    const s = loadState();
    if (test.id) {
      const idx = s.labTests.findIndex((x) => x.id === test.id);
      if (idx >= 0) {
        s.labTests[idx] = { ...s.labTests[idx], ...test };
        saveState(s);
        return s.labTests[idx];
      }
    }
    const created: LabTest = {
      id: `lab-${Math.random().toString(36).slice(2, 7)}`,
      code: test.code || `LAB-${Math.floor(100 + Math.random() * 899)}`,
      nameAr: test.nameAr || 'تحليل جديد',
      category: test.category || 'تحاليل دم ووظائف',
      priceEgp: Number(test.priceEgp ?? 250),
      durationMinutes: Number(test.durationMinutes ?? 15),
      sampleType: test.sampleType || 'دم وريدي',
      preparationAr: test.preparationAr || 'لا يشترط الصيام',
      turnaroundHours: Number(test.turnaroundHours ?? 4),
      isPackage: Boolean(test.isPackage),
      isActive: true,
    };
    s.labTests.push(created);
    saveState(s);
    return created;
  },

  deleteLabTest(id: string): void {
    const s = loadState();
    s.labTests = s.labTests.filter((x) => x.id !== id);
    saveState(s);
  },

  saveRadiology(exam: Partial<RadiologyExam> & { id?: string }): RadiologyExam {
    const s = loadState();
    if (exam.id) {
      const idx = s.radiologyExams.findIndex((x) => x.id === exam.id);
      if (idx >= 0) {
        s.radiologyExams[idx] = { ...s.radiologyExams[idx], ...exam };
        saveState(s);
        return s.radiologyExams[idx];
      }
    }
    const created: RadiologyExam = {
      id: `rad-${Math.random().toString(36).slice(2, 7)}`,
      code: exam.code || `RAD-${Math.floor(100 + Math.random() * 899)}`,
      nameAr: exam.nameAr || 'فحص أشعة جديد',
      tier: exam.tier || 'أشعة عادية X-Ray',
      deviceId: exam.deviceId || 'dev-xray-1',
      deviceNameAr: exam.deviceNameAr || 'جهاز الأشعة الرقمية DR-1',
      priceEgp: Number(exam.priceEgp ?? 400),
      durationMinutes: Number(exam.durationMinutes ?? 20),
      requiresContrast: Boolean(exam.requiresContrast),
      preparationAr: exam.preparationAr || 'لا توجد تحضيرات خاصة',
      isActive: true,
    };
    s.radiologyExams.push(created);
    saveState(s);
    return created;
  },

  deleteRadiology(id: string): void {
    const s = loadState();
    s.radiologyExams = s.radiologyExams.filter((x) => x.id !== id);
    saveState(s);
  },

  saveDialysis(svc: Partial<DialysisService> & { id?: string }): DialysisService {
    const s = loadState();
    if (svc.id) {
      const idx = s.dialysisServices.findIndex((x) => x.id === svc.id);
      if (idx >= 0) {
        s.dialysisServices[idx] = { ...s.dialysisServices[idx], ...svc };
        saveState(s);
        return s.dialysisServices[idx];
      }
    }
    const created: DialysisService = {
      id: `dia-${Math.random().toString(36).slice(2, 7)}`,
      nameAr: svc.nameAr || 'خدمة غسيل / رعاية جديدة',
      unitId: svc.unitId || 'dial-chair-1',
      unitNameAr: svc.unitNameAr || 'وحدة الغسيل — سرير 1',
      category: svc.category || 'غسيل كلوي',
      priceEgp: Number(svc.priceEgp ?? 1100),
      durationMinutes: Number(svc.durationMinutes ?? 240),
      notesAr: svc.notesAr || '',
      isActive: true,
    };
    s.dialysisServices.push(created);
    saveState(s);
    return created;
  },

  deleteDialysis(id: string): void {
    const s = loadState();
    s.dialysisServices = s.dialysisServices.filter((x) => x.id !== id);
    saveState(s);
  },

  saveVetService(svc: Partial<VetService> & { id?: string }): VetService {
    const s = loadState();
    if (svc.id) {
      const idx = s.vetServices.findIndex((x) => x.id === svc.id);
      if (idx >= 0) {
        s.vetServices[idx] = { ...s.vetServices[idx], ...svc };
        saveState(s);
        return s.vetServices[idx];
      }
    }
    const created: VetService = {
      id: `vet-${Math.random().toString(36).slice(2, 7)}`,
      nameAr: svc.nameAr || 'خدمة بيطرية جديدة',
      category: svc.category || 'كشف بيطري',
      roomId: svc.roomId || 'vet-room-1',
      roomNameAr: svc.roomNameAr || 'عيادة الكشف البيطري 1',
      priceEgp: Number(svc.priceEgp ?? 300),
      durationMinutes: Number(svc.durationMinutes ?? 30),
      notesAr: svc.notesAr || '',
      isActive: true,
    };
    s.vetServices.push(created);
    saveState(s);
    return created;
  },

  deleteVetService(id: string): void {
    const s = loadState();
    s.vetServices = s.vetServices.filter((x) => x.id !== id);
    saveState(s);
  },

  getSlots(params: {
    resourceKey: string;
    date: string;
    durationMinutes: number;
    openTime?: string;
    closeTime?: string;
  }): SlotInfo[] {
    const s = loadState();
    const dur = Math.max(10, Math.min(360, params.durationMinutes || 20));
    const openMin = parseMinutes(params.openTime || '09:00');
    const closeMin = parseMinutes(params.closeTime || '22:00');
    if (openMin < 0 || closeMin <= openMin) return [];

    const existingItems = s.bookings
      .filter((b) => b.status !== 'cancelled')
      .flatMap((b) => b.items)
      .filter((i) => i.resourceKey === params.resourceKey && i.appointmentDate === params.date);

    const { dateStr: today, minutes: nowMin } = getCairoParts();
    const slots: SlotInfo[] = [];

    for (let cur = openMin; cur + dur <= closeMin; cur += dur) {
      const time = formatMin(cur);
      const endMin = cur + dur;
      const endTime = formatMin(endMin);
      if (params.date < today || (params.date === today && cur <= nowMin)) {
        slots.push({ time, endTime, available: false, reason: 'past' });
      } else if (existingItems.some((i) => i.startMinutes < endMin && i.endMinutes > cur)) {
        slots.push({ time, endTime, available: false, reason: 'booked' });
      } else {
        slots.push({ time, endTime, available: true });
      }
    }
    return slots;
  },

  createBooking(payload: {
    patientName: string;
    patientPhone: string;
    petInfo?: string;
    branchId: string;
    discountEgp?: number;
    notes?: string;
    items: CartItem[];
  }): { booking: Booking; whatsappUrl: string } {
    const s = loadState();
    const name = payload.patientName.trim();
    if (name.length < 2) throw new Error('يرجى إدخال اسم المريض أو العميل.');
    const phone = normalizeEgyptPhone(payload.patientPhone);
    if (!phone.valid) throw new Error('يرجى إدخال رقم هاتف مصري صحيح (010/011/012/015).');
    if (!payload.items.length) throw new Error('سلة الخدمات فارغة.');

    for (const item of payload.items) {
      const reqFlags = CAT_FEATURES[item.category];
      if (!reqFlags || reqFlags.some((f) => !s.featureFlags[f])) {
        throw new Error(`القسم المطلوب (${item.serviceName}) مقفول حالياً من قِبل المالك.`);
      }
      if (item.category === 'clinic' && item.resourceKey.startsWith('doctor:')) {
        const docId = item.resourceKey.replace('doctor:', '');
        const doc = s.doctors.find((d) => d.id === docId);
        if (doc?.sector === 'vet' && !s.featureFlags.veterinary_clinic) {
          throw new Error('القطاع البيطري مقفول حالياً.');
        }
        if (doc?.sector !== 'vet' && !s.featureFlags.human_medicine) {
          throw new Error('الطب البشري مقفول حالياً.');
        }
      }
    }

    const { dateStr: today, minutes: nowMin } = getCairoParts();
    const activeItems = s.bookings.filter((b) => b.status !== 'cancelled').flatMap((b) => b.items);
    const prepared: BookingItem[] = [];
    const bookingId = `bk-${Math.random().toString(36).slice(2, 9)}`;

    for (const item of payload.items) {
      const isTimed = item.category !== 'pharmacy';
      const startMin = parseMinutes(item.startTime);
      if (startMin < 0) throw new Error(`توقيت غير صالح للخدمة ${item.serviceName}`);
      if (isTimed && (item.appointmentDate < today || (item.appointmentDate === today && startMin <= nowMin))) {
        const dayAr = getArabicDayName(item.appointmentDate);
        throw new Error(
          `لا يمكن الحجز في موعد قديم أو منقضٍ (يوم ${dayAr} ${item.appointmentDate} الساعة ${formatArabicTime12h(item.startTime)}).`
        );
      }
      const dur = Math.max(10, Math.min(360, item.durationMinutes || 20));
      const endMin = startMin + dur;

      if (isTimed) {
        const dayAr = getArabicDayName(item.appointmentDate);
        const conflictExisting = activeItems.find(
          (ex) =>
            ex.resourceKey === item.resourceKey &&
            ex.appointmentDate === item.appointmentDate &&
            ex.startMinutes < endMin &&
            ex.endMinutes > startMin
        );
        if (conflictExisting) {
          throw new Error(
            `مرفوض (منع التداخل): الموعد محجوز مسبقاً على ${item.resourceLabel} يوم ${dayAr} ${item.appointmentDate} الساعة ${formatArabicTime12h(conflictExisting.startTime)}. يرجى اختيار توقيت آخر.`
          );
        }

        const conflictCart = prepared.find(
          (ex) =>
            ex.resourceKey === item.resourceKey &&
            ex.appointmentDate === item.appointmentDate &&
            ex.startMinutes < endMin &&
            ex.endMinutes > startMin
        );
        if (conflictCart) {
          throw new Error(
            `يوجد تعارض زمني داخل نفس السلة على ${item.resourceLabel} يوم ${dayAr} ${item.appointmentDate} الساعة ${formatArabicTime12h(item.startTime)}.`
          );
        }
      }

      prepared.push({
        id: `bki-${Math.random().toString(36).slice(2, 9)}`,
        bookingId,
        category: item.category,
        serviceId: item.serviceId,
        serviceName: item.serviceName,
        resourceKey: item.resourceKey,
        resourceLabel: item.resourceLabel,
        branchId: item.branchId || payload.branchId,
        appointmentDate: item.appointmentDate,
        startTime: item.startTime,
        endTime: formatMin(endMin),
        startMinutes: startMin,
        endMinutes: endMin,
        durationMinutes: dur,
        priceEgp: Number(item.priceEgp || 0),
        visitType: item.visitType || 'procedure',
        notes: item.notes || '',
      });
    }

    const subtotal = prepared.reduce((acc, i) => acc + i.priceEgp, 0);
    const discount = Math.max(0, Math.min(subtotal, Number(payload.discountEgp || 0)));
    const total = Math.max(0, subtotal - discount);
    const refCode = `MPP-${today.replace(/-/g, '')}-${Math.floor(1000 + Math.random() * 9000)}`;

    const user = this.getCurrentUser();
    const booking: Booking = {
      id: bookingId,
      referenceCode: refCode,
      userId: user?.id || null,
      patientName: name,
      patientPhone: phone.local,
      petInfo: (payload.petInfo || '').trim(),
      branchId: payload.branchId,
      subtotalEgp: subtotal,
      discountEgp: discount,
      totalEgp: total,
      status: 'confirmed',
      notes: (payload.notes || '').trim(),
      createdAt: new Date().toISOString(),
      items: prepared,
    };

    s.bookings.unshift(booking);
    saveState(s);

    const facWa = normalizeEgyptPhone(s.facility.whatsapp).whatsapp || '201022334455';
    const summaryText = prepared
      .map(
        (i, idx) =>
          `${idx + 1}. ${i.serviceName} (${getArabicDayName(i.appointmentDate)} ${i.appointmentDate} - ${formatArabicTime12h(i.startTime)}) = ${i.priceEgp} EGP`
      )
      .join('\n');
    const waUrl = `https://wa.me/${facWa}?text=${encodeURIComponent(
      `حجز مؤكد - ${s.facility.nameAr}\nالرقم المرجعي: ${refCode}\nالاسم: ${name}\nالهاتف: ${phone.local}\n${summaryText}\nالإجمالي: ${total} ج.م (EGP)`
    )}`;

    return { booking, whatsappUrl: waUrl };
  },

  listBookings(publicDoctorFilter = false): Booking[] {
    const s = loadState();
    if (publicDoctorFilter) return s.bookings.filter((b) => b.status !== 'cancelled');
    const u = this.getCurrentUser();
    if (!u) return [];
    if (u.role === 'patient') return s.bookings.filter((b) => b.userId === u.id);
    return s.bookings;
  },

  updateBookingStatus(id: string, status: BookingStatus): void {
    const s = loadState();
    const b = s.bookings.find((x) => x.id === id);
    if (b) {
      b.status = status;
      saveState(s);
    }
  },

  getReportsSummary(branchId?: string): ReportsSummary {
    const s = loadState();
    const filtered =
      branchId && branchId !== 'all' ? s.bookings.filter((b) => b.branchId === branchId) : s.bookings;
    const active = filtered.filter((b) => b.status !== 'cancelled');
    const byCategory: Record<string, { count: number; revenueEgp: number }> = {};

    for (const b of active) {
      for (const item of b.items) {
        if (!byCategory[item.category]) byCategory[item.category] = { count: 0, revenueEgp: 0 };
        byCategory[item.category].count += 1;
        byCategory[item.category].revenueEgp += item.priceEgp;
      }
    }

    return {
      totalBookings: filtered.length,
      confirmedCount: filtered.filter((b) => b.status === 'confirmed').length,
      completedCount: filtered.filter((b) => b.status === 'completed').length,
      pendingCount: filtered.filter((b) => b.status === 'pending').length,
      cancelledCount: filtered.filter((b) => b.status === 'cancelled').length,
      totalRevenueEgp: active.reduce((sum, b) => sum + b.totalEgp, 0),
      byCategory,
      bookings: filtered,
    };
  },
};
