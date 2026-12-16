import { localEngine } from './localEngine';
import type {
  Booking,
  BookingStatus,
  BootstrapData,
  Branch,
  BundlePresetId,
  CartItem,
  DialysisService,
  Doctor,
  FacilityConfig,
  FeatureFlagsMap,
  HospitalService,
  LabTest,
  NurseTech,
  PharmacyItem,
  RadiologyExam,
  ReportsSummary,
  SecurityGateLog,
  SlotInfo,
  Specialty,
  StaffMember,
  UserAccount,
  UserRole,
  VetService,
} from '../types';

const TOKEN_KEY = 'medicalplus_pro_jwt';
const OWNER_GATE_KEY = 'medicalplus_pro_owner_gate_token';

const isLocalhost =
  typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

const API_BASE =
  (import.meta as unknown as { env?: Record<string, string> }).env?.VITE_API_BASE ||
  (isLocalhost ? 'http://localhost:4100' : '');

let detectedBackend: 'unknown' | 'sqlite' | 'pwa-local' = API_BASE ? 'unknown' : 'pwa-local';

export function getStorageMode(): 'sqlite' | 'pwa-local' {
  return detectedBackend === 'sqlite' ? 'sqlite' : 'pwa-local';
}

async function detectBackend(): Promise<boolean> {
  if (!API_BASE) {
    detectedBackend = 'pwa-local';
    return false;
  }
  if (detectedBackend === 'sqlite') return true;
  if (detectedBackend === 'pwa-local') return false;
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 900);
    const res = await fetch(`${API_BASE}/api/health`, { signal: controller.signal });
    clearTimeout(timer);
    if (res.ok) {
      detectedBackend = 'sqlite';
      return true;
    }
  } catch {
    // fallback to offline PWA localEngine
  }
  detectedBackend = 'pwa-local';
  return false;
}

async function http<T>(path: string, init?: RequestInit): Promise<T> {
  const token = localStorage.getItem(TOKEN_KEY);
  const ownerGate = sessionStorage.getItem(OWNER_GATE_KEY);
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((init?.headers as Record<string, string>) || {}),
  };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  if (ownerGate) headers['X-Owner-Unlock-Token'] = ownerGate;

  const res = await fetch(`${API_BASE}${path}`, { ...init, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || data.error || `HTTP ${res.status}`);
  }
  return data as T;
}

export const api = {
  async bootstrap(): Promise<BootstrapData> {
    if (await detectBackend()) {
      return http<BootstrapData>('/api/bootstrap');
    }
    return localEngine.getBootstrap();
  },

  async login(email: string, password: string): Promise<UserAccount> {
    if (await detectBackend()) {
      const res = await http<{ token: string; user: UserAccount }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      localStorage.setItem(TOKEN_KEY, res.token);
      return res.user;
    }
    const res = localEngine.login(email, password);
    localStorage.setItem(TOKEN_KEY, res.token);
    return res.user;
  },

  async register(payload: {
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
  }): Promise<UserAccount> {
    if (await detectBackend()) {
      const res = await http<{ token: string; user: UserAccount }>('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      localStorage.setItem(TOKEN_KEY, res.token);
      return res.user;
    }
    const res = localEngine.register(payload);
    localStorage.setItem(TOKEN_KEY, res.token);
    return res.user;
  },

  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    localEngine.logout();
  },

  async changePassword(currentPassword: string, newPassword: string): Promise<void> {
    if (await detectBackend()) {
      await http('/api/auth/change-password', {
        method: 'POST',
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      return;
    }
    localEngine.changePassword(currentPassword, newPassword);
  },

  async listUsers(): Promise<UserAccount[]> {
    if (await detectBackend()) {
      const res = await http<{ users: UserAccount[] }>('/api/users');
      return res.users;
    }
    return localEngine.listUsers();
  },

  async createUser(payload: { fullName: string; email: string; phone: string; role: UserRole; password: string }): Promise<UserAccount> {
    if (await detectBackend()) {
      const res = await http<{ user: UserAccount }>('/api/users', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      return res.user;
    }
    return localEngine.createUser(payload);
  },

  async updateUser(id: string, patch: Partial<UserAccount> & { newPassword?: string }): Promise<void> {
    if (await detectBackend()) {
      await http(`/api/users/${id}`, { method: 'PUT', body: JSON.stringify(patch) });
      return;
    }
    localEngine.updateUser(id, patch);
  },

  async deleteUser(id: string): Promise<void> {
    if (await detectBackend()) {
      await http(`/api/users/${id}`, { method: 'DELETE' });
      return;
    }
    localEngine.deleteUser(id);
  },

  async verifyOwnerMaster(masterPassword: string): Promise<boolean> {
    if (await detectBackend()) {
      try {
        const res = await http<{ unlocked: boolean; ownerUnlockToken: string }>('/api/owner/verify', {
          method: 'POST',
          body: JSON.stringify({ masterPassword }),
        });
        sessionStorage.setItem(OWNER_GATE_KEY, res.ownerUnlockToken);
        return res.unlocked;
      } catch {
        return false;
      }
    }
    return localEngine.verifyOwnerMaster(masterPassword);
  },

  async updateFeatureFlags(masterPassword: string, features: Partial<FeatureFlagsMap>): Promise<FeatureFlagsMap> {
    if (await detectBackend()) {
      const res = await http<{ featureFlags: FeatureFlagsMap }>('/api/owner/features', {
        method: 'PUT',
        headers: { 'X-Owner-Master-Password': masterPassword },
        body: JSON.stringify({ features, masterPassword }),
      });
      return res.featureFlags;
    }
    return localEngine.updateFeatureFlags(masterPassword, features);
  },

  async applyPreset(masterPassword: string, presetId: BundlePresetId): Promise<FeatureFlagsMap> {
    if (await detectBackend()) {
      const res = await http<{ featureFlags: FeatureFlagsMap }>('/api/owner/preset', {
        method: 'POST',
        headers: { 'X-Owner-Master-Password': masterPassword },
        body: JSON.stringify({ presetId, masterPassword }),
      });
      return res.featureFlags;
    }
    return localEngine.applyPreset(masterPassword, presetId);
  },

  async wipeDemoData(): Promise<void> {
    if (await detectBackend()) {
      await http('/api/admin/wipe-demo-data', {
        method: 'POST',
        body: JSON.stringify({ confirmWipe: 'WIPE_ALL_DEMO_DATA' }),
      });
      return;
    }
    localEngine.wipeDemoData('WIPE_ALL_DEMO_DATA');
  },

  async restoreDemoData(): Promise<void> {
    if (await detectBackend()) {
      await http('/api/admin/restore-demo-data', { method: 'POST' });
      return;
    }
    localEngine.restoreDemoData();
  },

  async updateFacility(patch: Partial<FacilityConfig>): Promise<FacilityConfig> {
    if (await detectBackend()) {
      const res = await http<{ facility: FacilityConfig }>('/api/admin/facility', {
        method: 'PUT',
        body: JSON.stringify(patch),
      });
      return res.facility;
    }
    return localEngine.updateFacility(patch);
  },

  async saveBranch(branch: Partial<Branch> & { id?: string }): Promise<Branch> {
    if (await detectBackend()) {
      const method = branch.id ? 'PUT' : 'POST';
      const url = branch.id ? `/api/admin/branches/${branch.id}` : '/api/admin/branches';
      const res = await http<{ branch: Branch }>(url, { method, body: JSON.stringify(branch) });
      return res.branch;
    }
    return localEngine.saveBranch(branch);
  },

  async deleteBranch(id: string): Promise<void> {
    if (await detectBackend()) {
      await http(`/api/admin/branches/${id}`, { method: 'DELETE' });
      return;
    }
    localEngine.deleteBranch(id);
  },

  async saveSpecialty(spec: Partial<Specialty> & { id?: string }): Promise<Specialty> {
    if (await detectBackend()) {
      const method = spec.id ? 'PUT' : 'POST';
      const url = spec.id ? `/api/admin/specialties/${spec.id}` : '/api/admin/specialties';
      const res = await http<{ specialty: Specialty }>(url, { method, body: JSON.stringify(spec) });
      return res.specialty;
    }
    return localEngine.saveSpecialty(spec);
  },

  async deleteSpecialty(id: string): Promise<void> {
    if (await detectBackend()) {
      await http(`/api/admin/specialties/${id}`, { method: 'DELETE' });
      return;
    }
    localEngine.deleteSpecialty(id);
  },

  async saveDoctor(doc: Partial<Doctor> & { id?: string }): Promise<Doctor> {
    if (await detectBackend()) {
      const method = doc.id ? 'PUT' : 'POST';
      const url = doc.id ? `/api/admin/doctors/${doc.id}` : '/api/admin/doctors';
      const res = await http<{ doctor: Doctor }>(url, { method, body: JSON.stringify(doc) });
      return res.doctor;
    }
    return localEngine.saveDoctor(doc);
  },

  async replaceDoctor(
    id: string,
    payload: {
      newNameAr: string;
      newTitleAr?: string;
      newRankAr?: Doctor['rankAr'];
      consultationPrice?: number;
      followupPrice?: number;
      bioAr?: string;
    }
  ): Promise<Doctor> {
    if (await detectBackend()) {
      const res = await http<{ doctor: Doctor }>(`/api/admin/doctors/${id}/replace`, {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      return res.doctor;
    }
    return localEngine.replaceDoctor(id, payload);
  },

  async deleteDoctor(id: string): Promise<void> {
    if (await detectBackend()) {
      await http(`/api/admin/doctors/${id}`, { method: 'DELETE' });
      return;
    }
    localEngine.deleteDoctor(id);
  },

  async saveHospitalService(svc: Partial<HospitalService> & { id?: string }): Promise<HospitalService> {
    if (await detectBackend()) {
      const method = svc.id ? 'PUT' : 'POST';
      const url = svc.id ? `/api/admin/hospital-services/${svc.id}` : '/api/admin/hospital-services';
      const res = await http<{ hospitalService: HospitalService }>(url, { method, body: JSON.stringify(svc) });
      return res.hospitalService;
    }
    return localEngine.saveHospitalService(svc);
  },

  async deleteHospitalService(id: string): Promise<void> {
    if (await detectBackend()) {
      await http(`/api/admin/hospital-services/${id}`, { method: 'DELETE' });
      return;
    }
    localEngine.deleteHospitalService(id);
  },

  async savePharmacyItem(item: Partial<PharmacyItem> & { id?: string }): Promise<PharmacyItem> {
    if (await detectBackend()) {
      const method = item.id ? 'PUT' : 'POST';
      const url = item.id ? `/api/admin/pharmacy/${item.id}` : '/api/admin/pharmacy';
      const res = await http<{ pharmacyItem: PharmacyItem }>(url, { method, body: JSON.stringify(item) });
      return res.pharmacyItem;
    }
    return localEngine.savePharmacyItem(item);
  },

  async dispensePharmacyItem(id: string, quantity = 1): Promise<PharmacyItem> {
    if (await detectBackend()) {
      const res = await http<{ pharmacyItem: PharmacyItem }>(`/api/pharmacy/${id}/dispense`, {
        method: 'POST',
        body: JSON.stringify({ quantity }),
      });
      return res.pharmacyItem;
    }
    return localEngine.dispensePharmacyItem(id, quantity);
  },

  async deletePharmacyItem(id: string): Promise<void> {
    if (await detectBackend()) {
      await http(`/api/admin/pharmacy/${id}`, { method: 'DELETE' });
      return;
    }
    localEngine.deletePharmacyItem(id);
  },

  async saveStaffMember(
    member: Partial<StaffMember> & { id?: string; loginPassword?: string }
  ): Promise<StaffMember> {
    if (await detectBackend()) {
      const method = member.id ? 'PUT' : 'POST';
      const url = member.id ? `/api/admin/staff/${member.id}` : '/api/admin/staff';
      const res = await http<{ staffMember: StaffMember }>(url, { method, body: JSON.stringify(member) });
      return res.staffMember;
    }
    return localEngine.saveStaffMember(member);
  },

  async deleteStaffMember(id: string): Promise<void> {
    if (await detectBackend()) {
      await http(`/api/admin/staff/${id}`, { method: 'DELETE' });
      return;
    }
    localEngine.deleteStaffMember(id);
  },

  async addSecurityLog(log: Omit<SecurityGateLog, 'id' | 'createdAt'>): Promise<SecurityGateLog> {
    if (await detectBackend()) {
      const res = await http<{ securityLog: SecurityGateLog }>('/api/security/logs', {
        method: 'POST',
        body: JSON.stringify(log),
      });
      return res.securityLog;
    }
    return localEngine.addSecurityLog(log);
  },

  async deleteSecurityLog(id: string): Promise<void> {
    if (await detectBackend()) {
      await http(`/api/security/logs/${id}`, { method: 'DELETE' });
      return;
    }
    localEngine.deleteSecurityLog(id);
  },

  async saveNurse(nurse: Partial<NurseTech> & { id?: string }): Promise<NurseTech> {
    if (await detectBackend()) {
      const method = nurse.id ? 'PUT' : 'POST';
      const url = nurse.id ? `/api/admin/nursing/${nurse.id}` : '/api/admin/nursing';
      const res = await http<{ nurse: NurseTech }>(url, { method, body: JSON.stringify(nurse) });
      return res.nurse;
    }
    return localEngine.saveNurse(nurse);
  },

  async deleteNurse(id: string): Promise<void> {
    if (await detectBackend()) {
      await http(`/api/admin/nursing/${id}`, { method: 'DELETE' });
      return;
    }
    localEngine.deleteNurse(id);
  },

  async saveLabTest(test: Partial<LabTest> & { id?: string }): Promise<LabTest> {
    if (await detectBackend()) {
      const method = test.id ? 'PUT' : 'POST';
      const url = test.id ? `/api/admin/lab-tests/${test.id}` : '/api/admin/lab-tests';
      const res = await http<{ labTest: LabTest }>(url, { method, body: JSON.stringify(test) });
      return res.labTest;
    }
    return localEngine.saveLabTest(test);
  },

  async deleteLabTest(id: string): Promise<void> {
    if (await detectBackend()) {
      await http(`/api/admin/lab-tests/${id}`, { method: 'DELETE' });
      return;
    }
    localEngine.deleteLabTest(id);
  },

  async saveRadiology(exam: Partial<RadiologyExam> & { id?: string }): Promise<RadiologyExam> {
    if (await detectBackend()) {
      const method = exam.id ? 'PUT' : 'POST';
      const url = exam.id ? `/api/admin/radiology/${exam.id}` : '/api/admin/radiology';
      const res = await http<{ radiologyExam: RadiologyExam }>(url, { method, body: JSON.stringify(exam) });
      return res.radiologyExam;
    }
    return localEngine.saveRadiology(exam);
  },

  async deleteRadiology(id: string): Promise<void> {
    if (await detectBackend()) {
      await http(`/api/admin/radiology/${id}`, { method: 'DELETE' });
      return;
    }
    localEngine.deleteRadiology(id);
  },

  async saveDialysis(svc: Partial<DialysisService> & { id?: string }): Promise<DialysisService> {
    if (await detectBackend()) {
      const method = svc.id ? 'PUT' : 'POST';
      const url = svc.id ? `/api/admin/dialysis/${svc.id}` : '/api/admin/dialysis';
      const res = await http<{ dialysisService: DialysisService }>(url, { method, body: JSON.stringify(svc) });
      return res.dialysisService;
    }
    return localEngine.saveDialysis(svc);
  },

  async deleteDialysis(id: string): Promise<void> {
    if (await detectBackend()) {
      await http(`/api/admin/dialysis/${id}`, { method: 'DELETE' });
      return;
    }
    localEngine.deleteDialysis(id);
  },

  async saveVetService(svc: Partial<VetService> & { id?: string }): Promise<VetService> {
    if (await detectBackend()) {
      const method = svc.id ? 'PUT' : 'POST';
      const url = svc.id ? `/api/admin/vet-services/${svc.id}` : '/api/admin/vet-services';
      const res = await http<{ vetService: VetService }>(url, { method, body: JSON.stringify(svc) });
      return res.vetService;
    }
    return localEngine.saveVetService(svc);
  },

  async deleteVetService(id: string): Promise<void> {
    if (await detectBackend()) {
      await http(`/api/admin/vet-services/${id}`, { method: 'DELETE' });
      return;
    }
    localEngine.deleteVetService(id);
  },

  async getSlots(params: {
    resourceKey: string;
    date: string;
    durationMinutes: number;
    openTime?: string;
    closeTime?: string;
  }): Promise<SlotInfo[]> {
    if (await detectBackend()) {
      const q = new URLSearchParams({
        resourceKey: params.resourceKey,
        date: params.date,
        durationMinutes: String(params.durationMinutes),
        openTime: params.openTime || '09:00',
        closeTime: params.closeTime || '22:00',
      });
      const res = await http<{ slots: SlotInfo[] }>(`/api/slots?${q.toString()}`);
      return res.slots;
    }
    return localEngine.getSlots(params);
  },

  async createBooking(payload: {
    patientName: string;
    patientPhone: string;
    petInfo?: string;
    branchId: string;
    discountEgp?: number;
    notes?: string;
    items: CartItem[];
  }): Promise<{ booking: Booking; whatsappUrl: string }> {
    if (await detectBackend()) {
      return http<{ booking: Booking; whatsappUrl: string }>('/api/bookings', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    }
    return localEngine.createBooking(payload);
  },

  async listBookings(): Promise<Booking[]> {
    if (await detectBackend()) {
      const res = await http<{ bookings: Booking[] }>('/api/bookings');
      return res.bookings;
    }
    return localEngine.listBookings();
  },

  async updateBookingStatus(id: string, status: BookingStatus): Promise<void> {
    if (await detectBackend()) {
      await http(`/api/bookings/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) });
      return;
    }
    localEngine.updateBookingStatus(id, status);
  },

  async getReportsSummary(branchId?: string): Promise<ReportsSummary> {
    if (await detectBackend()) {
      const q = branchId ? `?branchId=${encodeURIComponent(branchId)}` : '';
      return http<ReportsSummary>(`/api/reports/summary${q}`);
    }
    return localEngine.getReportsSummary(branchId);
  },

  resetDemo(): BootstrapData {
    return localEngine.resetDemo();
  },
};
