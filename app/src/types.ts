export type FeatureKey =
  | 'human_medicine'
  | 'veterinary_clinic'
  | 'hospital_wing'
  | 'clinics_consultations'
  | 'multi_doctor'
  | 'nursing_staff'
  | 'pharmacy_division'
  | 'security_gates'
  | 'staff_hr'
  | 'medical_lab'
  | 'radiology_imaging'
  | 'dialysis_specialized'
  | 'multi_branch'
  | 'reports_a4_print'
  | 'accounts_auth';

export type BundlePresetId =
  | 'small_clinic'
  | 'lab_radiology'
  | 'polyclinic_complex'
  | 'human_only'
  | 'vet_only'
  | 'full_hospital';

export type UserRole = 'owner' | 'admin' | 'staff' | 'patient';

export type FacilityType =
  | 'integrated_hospital'
  | 'mega_clinics'
  | 'polyclinic'
  | 'medical_lab'
  | 'radiology_center'
  | 'specialty_clinic'
  | 'dialysis_center'
  | 'vet_hospital';

export type DoctorRank =
  | 'طبيب امتياز'
  | 'طبيب مقيم'
  | 'أخصائي'
  | 'استشاري'
  | 'استشاري أول'
  | 'رئيس قسم'
  | 'أستاذ مساعد'
  | 'أستاذ دكتور'
  | 'طبيب بيطري أخصائي'
  | 'استشاري بيطري';

export type StaffJobTitle =
  | 'مدير مستشفى'
  | 'نائب مدير'
  | 'مدير فرع'
  | 'مدير إداري'
  | 'طبيب استشاري'
  | 'طبيب أخصائي'
  | 'طبيب مقيم'
  | 'رئيس تمريض'
  | 'مشرف تمريض'
  | 'ممرض'
  | 'ممرضة'
  | 'فني تمريض'
  | 'مساعد تمريض'
  | 'صيدلي'
  | 'مساعد صيدلي'
  | 'أخصائي تحاليل'
  | 'فني مختبر'
  | 'أخصائي أشعة'
  | 'فني أشعة'
  | 'موظف استقبال'
  | 'موظف حسابات'
  | 'أمين خزينة'
  | 'محاسب'
  | 'فرد أمن'
  | 'مسؤول بوابة'
  | 'موظف شؤون عاملين'
  | 'كاتب إدخال بيانات'
  | 'عامل خدمات ومعاون'
  | 'عامل نظافة'
  | 'سائق إسعاف أو نقل';

export type StaffDivision =
  | 'hospital'
  | 'clinics'
  | 'nursing'
  | 'pharmacy'
  | 'security'
  | 'lab'
  | 'radiology'
  | 'admin';

export type NavTab =
  | 'home'
  | 'departments'
  | 'hospital'
  | 'clinics'
  | 'doctors'
  | 'nursing'
  | 'pharmacy'
  | 'security'
  | 'staff_hr'
  | 'lab'
  | 'radiology'
  | 'dialysis'
  | 'veterinary'
  | 'cart'
  | 'reports'
  | 'auth'
  | 'admin'
  | 'owner_locks';

export interface FacilityConfig {
  id: string;
  nameAr: string;
  nameEn: string;
  facilityType: FacilityType;
  taglineAr: string;
  logoText: string;
  address: string;
  phone: string;
  whatsapp: string;
  workingHours: string;
  currency: 'EGP';
  defaultMode: 'human' | 'vet' | 'both';
}

export type FeatureFlagsMap = Record<FeatureKey, boolean>;

export interface PresetDefinition {
  nameAr: string;
  descriptionAr: string;
  flags: FeatureFlagsMap;
}

export interface Branch {
  id: string;
  nameAr: string;
  nameEn: string;
  governorate: string;
  address: string;
  phone: string;
  whatsapp: string;
  workingHours: string;
  isActive: boolean;
}

export interface Specialty {
  id: string;
  nameAr: string;
  nameEn: string;
  sector: 'human' | 'vet';
  iconName: string;
  descriptionAr: string;
  isActive: boolean;
}

export interface Doctor {
  id: string;
  nameAr: string;
  titleAr: string;
  rankAr: DoctorRank;
  specialtyId: string;
  branchId: string;
  sector: 'human' | 'vet';
  consultationPrice: number;
  followupPrice: number;
  slotDurationMinutes: number;
  workStart: string;
  workEnd: string;
  workDays: string;
  bioAr: string;
  isActive: boolean;
}

export type NursingRole =
  | 'تمريض عيادات'
  | 'سحب عينات معمل'
  | 'فني أشعة'
  | 'تمريض غسيل كلوي'
  | 'تمريض عمليات';

export interface NurseTech {
  id: string;
  nameAr: string;
  roleTitle: NursingRole;
  departmentName: string;
  branchId: string;
  phone: string;
  shiftHours: string;
  isActive: boolean;
}

export interface HospitalService {
  id: string;
  nameAr: string;
  wingCategory: 'الأقسام الداخلية' | 'الطوارئ' | 'العمليات' | 'الرعاية المركزة' | 'الوحدات المتخصصة';
  unitId: string;
  unitNameAr: string;
  priceEgp: number;
  durationMinutes: number;
  notesAr: string;
  isActive: boolean;
}

export interface PharmacyItem {
  id: string;
  code: string;
  nameAr: string;
  category: 'أدوية' | 'مستلزمات طبية' | 'محاليل وحقن' | 'عناية وطوارئ';
  stockQty: number;
  priceEgp: number;
  requiresPrescription: boolean;
  expiryDate: string;
  notesAr: string;
  isActive: boolean;
}

export interface StaffMember {
  id: string;
  fullName: string;
  nationalId: string;
  jobTitle: StaffJobTitle;
  division: StaffDivision;
  departmentOrGate: string;
  branchId: string;
  phone: string;
  shiftHours: string;
  isActive: boolean;
  loginEmail: string;
  createdAt: string;
}

export interface SecurityGateLog {
  id: string;
  gateName: string;
  guardName: string;
  visitorOrPlate: string;
  logType: 'دخول' | 'خروج' | 'بلاغ أمني';
  notes: string;
  createdAt: string;
}

export type LabCategory =
  | 'تحاليل دم ووظائف'
  | 'سكر وغدد'
  | 'هرمونات وفيتامينات'
  | 'مزارع وفيروسات'
  | 'باقات التحاليل';

export interface LabTest {
  id: string;
  code: string;
  nameAr: string;
  category: LabCategory;
  priceEgp: number;
  durationMinutes: number;
  sampleType: string;
  preparationAr: string;
  turnaroundHours: number;
  isPackage: boolean;
  isActive: boolean;
}

export type RadiologyTier =
  | 'أشعة عادية X-Ray'
  | 'سونار ودوبلر وإيكو'
  | 'أشعة مقطعية CT'
  | 'رنين مغناطيسي MRI'
  | 'أشعة دقيقة ومستعصية وتداخلية';

export interface RadiologyExam {
  id: string;
  code: string;
  nameAr: string;
  tier: RadiologyTier;
  deviceId: string;
  deviceNameAr: string;
  priceEgp: number;
  durationMinutes: number;
  requiresContrast: boolean;
  preparationAr: string;
  isActive: boolean;
}

export interface DialysisService {
  id: string;
  nameAr: string;
  unitId: string;
  unitNameAr: string;
  category: 'غسيل كلوي' | 'رعاية متخصصة';
  priceEgp: number;
  durationMinutes: number;
  notesAr: string;
  isActive: boolean;
}

export interface VetService {
  id: string;
  nameAr: string;
  category: 'كشف بيطري' | 'تطعيمات' | 'سونار وأشعة بيطرية' | 'تحاليل بيطرية' | 'جراحة وتعقيم' | 'فندقة ورعاية';
  roomId: string;
  roomNameAr: string;
  priceEgp: number;
  durationMinutes: number;
  notesAr: string;
  isActive: boolean;
}

export interface UserAccount {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  role: UserRole;
  isActive: boolean;
  createdAt: string;
}

export type ServiceCategoryType =
  | 'hospital'
  | 'clinic'
  | 'lab'
  | 'radiology'
  | 'dialysis'
  | 'pharmacy'
  | 'vet';

export type BookingStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';

export interface CartItem {
  cartId: string;
  category: ServiceCategoryType;
  serviceId: string;
  serviceName: string;
  resourceKey: string;
  resourceLabel: string;
  branchId: string;
  appointmentDate: string;
  startTime: string;
  durationMinutes: number;
  priceEgp: number;
  visitType?: 'consultation' | 'followup' | 'procedure';
  notes?: string;
}

export interface BookingItem {
  id: string;
  bookingId: string;
  category: ServiceCategoryType;
  serviceId: string;
  serviceName: string;
  resourceKey: string;
  resourceLabel: string;
  branchId: string;
  appointmentDate: string;
  startTime: string;
  endTime: string;
  startMinutes: number;
  endMinutes: number;
  durationMinutes: number;
  priceEgp: number;
  visitType?: 'consultation' | 'followup' | 'procedure';
  notes?: string;
}

export interface Booking {
  id: string;
  referenceCode: string;
  userId: string | null;
  patientName: string;
  patientPhone: string;
  petInfo: string;
  branchId: string;
  subtotalEgp: number;
  discountEgp: number;
  totalEgp: number;
  status: BookingStatus;
  notes: string;
  createdAt: string;
  items: BookingItem[];
}

export interface SlotInfo {
  time: string;
  endTime: string;
  available: boolean;
  reason?: 'booked' | 'past';
}

export interface BootstrapData {
  facility: FacilityConfig;
  featureFlags: FeatureFlagsMap;
  presets: Record<BundlePresetId, PresetDefinition>;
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
  user: UserAccount | null;
}

export interface ReportsSummary {
  totalBookings: number;
  confirmedCount: number;
  completedCount: number;
  pendingCount: number;
  cancelledCount: number;
  totalRevenueEgp: number;
  byCategory: Record<string, { count: number; revenueEgp: number }>;
  bookings: Booking[];
}
