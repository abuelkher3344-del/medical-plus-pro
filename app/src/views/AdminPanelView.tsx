import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeftRight,
  Building2,
  CalendarClock,
  CheckCircle2,
  Coins,
  Plus,
  RotateCcw,
  Save,
  Stethoscope,
  Trash2,
  Users,
} from 'lucide-react';
import { api } from '../services/api';
import { DOCTOR_RANKS, FACILITY_TYPE_LABELS, getEffectiveFlags } from '../services/seedData';
import type {
  Booking,
  BookingStatus,
  BootstrapData,
  Doctor,
  DoctorRank,
  FacilityType,
  LabCategory,
  RadiologyTier,
  UserAccount,
  UserRole,
} from '../types';

interface AdminPanelViewProps {
  data: BootstrapData;
  user: UserAccount | null;
  onRefresh: () => Promise<void>;
}

type AdminSubTab =
  | 'facility'
  | 'specialties'
  | 'doctors'
  | 'pricing'
  | 'bookings'
  | 'users'
  | 'wipe_reset';

const LAB_CATS: LabCategory[] = [
  'تحاليل دم ووظائف',
  'سكر وغدد',
  'هرمونات وفيتامينات',
  'مزارع وفيروسات',
  'باقات التحاليل',
];

const RAD_TIERS: RadiologyTier[] = [
  'أشعة عادية X-Ray',
  'سونار ودوبلر وإيكو',
  'أشعة مقطعية CT',
  'رنين مغناطيسي MRI',
  'أشعة دقيقة ومستعصية وتداخلية',
];

export const AdminPanelView: React.FC<AdminPanelViewProps> = ({
  data,
  user,
  onRefresh,
}) => {
  const [subTab, setSubTab] = useState<AdminSubTab>(
    user?.role === 'staff' ? 'bookings' : 'facility'
  );
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  // Facility state
  const [facForm, setFacForm] = useState(data.facility);
  const [newBranchName, setNewBranchName] = useState('');
  const [newBranchGov, setNewBranchGov] = useState('الجيزة');
  const [newBranchAddr, setNewBranchAddr] = useState('');
  const [newBranchPhone, setNewBranchPhone] = useState('01055667788');

  // Specialty state
  const [specNameAr, setSpecNameAr] = useState('');
  const [specNameEn, setSpecNameEn] = useState('');
  const [specSector, setSpecSector] = useState<'human' | 'vet'>('human');
  const [specDesc, setSpecDesc] = useState('');

  // Doctor state + Replace modal
  const [docForm, setDocForm] = useState({
    nameAr: '',
    titleAr: 'استشاري',
    rankAr: 'استشاري' as DoctorRank,
    specialtyId: data.specialties[0]?.id || 'spec-internal',
    branchId: data.branches[0]?.id || 'br-maadi',
    consultationPrice: 400,
    followupPrice: 150,
    workStart: '10:00',
    workEnd: '22:00',
  });
  const [replaceTarget, setReplaceTarget] = useState<Doctor | null>(null);
  const [replaceName, setReplaceName] = useState('');
  const [replaceTitle, setReplaceTitle] = useState('');
  const [replaceRank, setReplaceRank] = useState<DoctorRank>('استشاري');
  const [replaceConsult, setReplaceConsult] = useState(400);
  const [replaceFollow, setReplaceFollow] = useState(150);

  // Pricing sub-tabs
  const [priceTab, setPriceTab] = useState<'doctors' | 'hospital' | 'lab' | 'radiology' | 'dialysis' | 'vet'>('doctors');
  const [newLab, setNewLab] = useState({
    code: '',
    nameAr: '',
    category: 'تحاليل دم ووظائف' as LabCategory,
    priceEgp: 250,
    preparationAr: 'لا يشترط الصيام',
  });
  const [newRad, setNewRad] = useState({
    code: '',
    nameAr: '',
    tier: 'أشعة عادية X-Ray' as RadiologyTier,
    deviceId: 'dev-xray-1',
    deviceNameAr: 'جهاز الأشعة الرقمية DR-1',
    priceEgp: 450,
    durationMinutes: 20,
    requiresContrast: false,
    preparationAr: 'لا توجد تحضيرات خاصة',
  });
  const [newDia, setNewDia] = useState({
    nameAr: '',
    category: 'غسيل كلوي' as 'غسيل كلوي' | 'رعاية متخصصة',
    unitId: 'dial-chair-1',
    unitNameAr: 'وحدة الغسيل — سرير 1',
    priceEgp: 1200,
    durationMinutes: 240,
  });
  const [newVet, setNewVet] = useState({
    nameAr: '',
    category: 'كشف بيطري' as const,
    roomId: 'vet-room-1',
    roomNameAr: 'عيادة الكشف البيطري 1',
    priceEgp: 300,
    durationMinutes: 30,
  });
  const [newHosp, setNewHosp] = useState({
    nameAr: '',
    wingCategory: 'الأقسام الداخلية' as const,
    unitId: 'hosp-room-101',
    unitNameAr: 'القسم الداخلي — غرفة 101',
    priceEgp: 1800,
    durationMinutes: 60,
  });

  // Bookings & Users
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [usersList, setUsersList] = useState<UserAccount[]>([]);
  const [newUser, setNewUser] = useState({
    fullName: '',
    email: '',
    phone: '',
    role: 'staff' as UserRole,
    password: '',
  });

  // Double-confirmation Wipe state
  const [wipeStep, setWipeStep] = useState<0 | 1>(0);
  const [wipeConfirmText, setWipeConfirmText] = useState('');

  useEffect(() => {
    setFacForm(data.facility);
  }, [data.facility]);

  useEffect(() => {
    if (subTab === 'bookings') {
      api.listBookings().then(setBookings).catch(() => setBookings([]));
    }
    if (subTab === 'users' && (user?.role === 'owner' || user?.role === 'admin')) {
      api.listUsers().then(setUsersList).catch(() => setUsersList([]));
    }
  }, [subTab, user?.role]);

  const notify = (text: string) => {
    setErr('');
    setMsg(text);
    setTimeout(() => setMsg(''), 4000);
  };

  const fail = (e: unknown) => {
    setMsg('');
    setErr(e instanceof Error ? e.message : 'حدث خطأ أثناء التنفيذ.');
  };

  if (!user || user.role === 'patient') {
    return (
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 text-center">
        <p className="font-bold text-sm text-rose-600">
          هذه اللوحة مخصصة لحسابات الإدارة أو الاستقبال أو المالك فقط.
        </p>
      </div>
    );
  }

  const isAdminOrOwner = user.role === 'owner' || user.role === 'admin';
  const eff = getEffectiveFlags(data.featureFlags);

  const tabs: Array<{ id: AdminSubTab; label: string; icon: React.ReactNode; show: boolean }> = [
    { id: 'facility', label: 'المنشأة والفروع', icon: <Building2 className="w-4 h-4" />, show: isAdminOrOwner },
    { id: 'specialties', label: 'التخصصات والأقسام', icon: <Stethoscope className="w-4 h-4" />, show: isAdminOrOwner && (eff.human || eff.vet) },
    { id: 'doctors', label: 'الأطباء والدرجات والتبديل', icon: <Users className="w-4 h-4" />, show: isAdminOrOwner && eff.doctors },
    { id: 'pricing', label: 'إدارة الأسعار (EGP)', icon: <Coins className="w-4 h-4" />, show: isAdminOrOwner },
    { id: 'bookings', label: 'الحجوزات اليومية', icon: <CalendarClock className="w-4 h-4" />, show: true },
    { id: 'users', label: 'المستخدمون والصلاحيات', icon: <Users className="w-4 h-4" />, show: isAdminOrOwner },
    { id: 'wipe_reset', label: 'تصفير البيانات (Wipe)', icon: <AlertTriangle className="w-4 h-4 text-rose-500" />, show: isAdminOrOwner },
  ];

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-black">لوحة الإدارة العامة والتحكم الشامل</h2>
          <span className="text-xs font-bold px-3 py-1 rounded-full bg-teal-50 dark:bg-teal-950 text-teal-700 dark:text-teal-300">
            الدور النشط: {user.role.toUpperCase()}
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {tabs
            .filter((t) => t.show)
            .map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setSubTab(t.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition ${
                  subTab === t.id
                    ? 'bg-teal-600 text-white shadow-sm'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                {t.icon}
                <span>{t.label}</span>
              </button>
            ))}
        </div>
      </div>

      {msg && (
        <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 p-3 text-xs font-bold text-emerald-800 dark:text-emerald-200 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{msg}</span>
        </div>
      )}
      {err && (
        <div className="rounded-2xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 p-3 text-xs font-bold text-rose-700 dark:text-rose-300">
          {err}
        </div>
      )}

      {/* 1. FACILITY & BRANCHES */}
      {subTab === 'facility' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                await api.updateFacility(facForm);
                await onRefresh();
                notify('تم تحديث بيانات وهوية المنشأة بنجاح.');
              } catch (error) {
                fail(error);
              }
            }}
            className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3"
          >
            <h3 className="font-black text-base">هوية وبيانات المنشأة</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="font-bold block mb-1">نوع المنشأة</label>
                <select
                  value={facForm.facilityType}
                  onChange={(e) => setFacForm({ ...facForm, facilityType: e.target.value as FacilityType })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-bold"
                >
                  {(Object.keys(FACILITY_TYPE_LABELS) as FacilityType[]).map((ft) => (
                    <option key={ft} value={ft}>
                      {FACILITY_TYPE_LABELS[ft]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="font-bold block mb-1">رمز الشعار (Logo Text)</label>
                <input
                  type="text"
                  value={facForm.logoText}
                  onChange={(e) => setFacForm({ ...facForm, logoText: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="font-bold block mb-1">الاسم بالعربية</label>
                <input
                  type="text"
                  value={facForm.nameAr}
                  onChange={(e) => setFacForm({ ...facForm, nameAr: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-bold"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="font-bold block mb-1">الوصف / الشعار النصي</label>
                <input
                  type="text"
                  value={facForm.taglineAr}
                  onChange={(e) => setFacForm({ ...facForm, taglineAr: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                />
              </div>
              <div>
                <label className="font-bold block mb-1">الهاتف</label>
                <input
                  type="text"
                  dir="ltr"
                  value={facForm.phone}
                  onChange={(e) => setFacForm({ ...facForm, phone: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                />
              </div>
              <div>
                <label className="font-bold block mb-1">واتساب</label>
                <input
                  type="text"
                  dir="ltr"
                  value={facForm.whatsapp}
                  onChange={(e) => setFacForm({ ...facForm, whatsapp: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="font-bold block mb-1">العنوان</label>
                <input
                  type="text"
                  value={facForm.address}
                  onChange={(e) => setFacForm({ ...facForm, address: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="font-bold block mb-1">ساعات العمل</label>
                <input
                  type="text"
                  value={facForm.workingHours}
                  onChange={(e) => setFacForm({ ...facForm, workingHours: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                />
              </div>
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold"
            >
              <Save className="w-4 h-4" /> حفظ التعديلات
            </button>
          </form>

          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4">
            <h3 className="font-black text-base">إدارة الفروع ({data.branches.length})</h3>
            <div className="space-y-2">
              {data.branches.map((br) => (
                <div
                  key={br.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-700 p-3 flex items-center justify-between gap-2 text-xs"
                >
                  <div>
                    <div className="font-extrabold">{br.nameAr}</div>
                    <div className="text-slate-500">
                      {br.governorate} • {br.address} • <span dir="ltr">{br.phone}</span>
                    </div>
                  </div>
                  {data.branches.length > 1 && (
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          await api.deleteBranch(br.id);
                          await onRefresh();
                          notify('تم حذف الفرع.');
                        } catch (error) {
                          fail(error);
                        }
                      }}
                      className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            {eff.multiBranch && (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  try {
                    await api.saveBranch({
                      nameAr: newBranchName,
                      governorate: newBranchGov,
                      address: newBranchAddr,
                      phone: newBranchPhone,
                    });
                    setNewBranchName('');
                    setNewBranchAddr('');
                    await onRefresh();
                    notify('تمت إضافة الفرع الجديد.');
                  } catch (error) {
                    fail(error);
                  }
                }}
                className="space-y-2.5 pt-3 border-t border-slate-200 dark:border-slate-800 text-xs"
              >
                <div className="font-bold">إضافة فرع جديد</div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    required
                    placeholder="اسم الفرع"
                    value={newBranchName}
                    onChange={(e) => setNewBranchName(e.target.value)}
                    className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                  />
                  <input
                    required
                    placeholder="المحافظة"
                    value={newBranchGov}
                    onChange={(e) => setNewBranchGov(e.target.value)}
                    className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                  />
                  <input
                    required
                    placeholder="العنوان"
                    value={newBranchAddr}
                    onChange={(e) => setNewBranchAddr(e.target.value)}
                    className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                  />
                  <input
                    required
                    dir="ltr"
                    placeholder="الهاتف"
                    value={newBranchPhone}
                    onChange={(e) => setNewBranchPhone(e.target.value)}
                    className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-teal-600 text-white font-bold"
                >
                  <Plus className="w-4 h-4" /> إضافة فرع
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* 2. SPECIALTIES */}
      {subTab === 'specialties' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                await api.saveSpecialty({
                  nameAr: specNameAr,
                  nameEn: specNameEn || specNameAr,
                  sector: specSector,
                  descriptionAr: specDesc,
                });
                setSpecNameAr('');
                setSpecNameEn('');
                setSpecDesc('');
                await onRefresh();
                notify('تمت إضافة التخصص بنجاح.');
              } catch (error) {
                fail(error);
              }
            }}
            className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3 text-xs h-fit"
          >
            <h3 className="font-black text-base">إضافة تخصص جديد</h3>
            <input
              required
              placeholder="اسم التخصص بالعربية"
              value={specNameAr}
              onChange={(e) => setSpecNameAr(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
            />
            <input
              placeholder="الاسم بالإنجليزية"
              value={specNameEn}
              onChange={(e) => setSpecNameEn(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
            />
            <select
              value={specSector}
              onChange={(e) => setSpecSector(e.target.value as 'human' | 'vet')}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-bold"
            >
              {eff.human && <option value="human">قطاع طبي بشري</option>}
              {eff.vet && <option value="vet">قطاع بيطري</option>}
            </select>
            <textarea
              rows={2}
              placeholder="وصف التخصص"
              value={specDesc}
              onChange={(e) => setSpecDesc(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
            />
            <button type="submit" className="w-full py-2.5 rounded-xl bg-teal-600 text-white font-bold">
              إضافة التخصص
            </button>
          </form>

          <div className="lg:col-span-2 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3">
            <h3 className="font-black text-base">قائمة التخصصات المتاحة ({data.specialties.length})</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {data.specialties.map((sp) => (
                <div
                  key={sp.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-700 p-3 flex items-center justify-between gap-2 text-xs"
                >
                  <div>
                    <div className="font-extrabold">{sp.nameAr}</div>
                    <div className="text-slate-500">{sp.nameEn} ({sp.sector === 'vet' ? 'بيطري' : 'بشري'})</div>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await api.deleteSpecialty(sp.id);
                      await onRefresh();
                      notify('تم حذف التخصص.');
                    }}
                    className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 3. DOCTORS + 10 RANKS + REPLACE */}
      {subTab === 'doctors' && (
        <div className="space-y-6">
          {replaceTarget && (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  await api.replaceDoctor(replaceTarget.id, {
                    newNameAr: replaceName,
                    newTitleAr: replaceTitle,
                    newRankAr: replaceRank,
                    consultationPrice: replaceConsult,
                    followupPrice: replaceFollow,
                  });
                  setReplaceTarget(null);
                  await onRefresh();
                  notify('تم تبديل الطبيب الراحل بالطبيب الجديد بنجاح.');
                } catch (error) {
                  fail(error);
                }
              }}
              className="rounded-2xl bg-amber-50 dark:bg-amber-950/50 border-2 border-amber-400 p-5 space-y-3 text-xs"
            >
              <h3 className="font-black text-sm text-amber-800 dark:text-amber-300">
                تبديل الطبيب الراحل ({replaceTarget.nameAr}) بطبيب جديد:
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5">
                <input
                  required
                  placeholder="اسم الطبيب الجديد"
                  value={replaceName}
                  onChange={(e) => setReplaceName(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-amber-300 bg-white dark:bg-slate-900"
                />
                <select
                  value={replaceRank}
                  onChange={(e) => setReplaceRank(e.target.value as DoctorRank)}
                  className="px-3 py-2 rounded-xl border border-amber-300 bg-white dark:bg-slate-900 font-bold"
                >
                  {DOCTOR_RANKS.map((r) => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
                <input
                  placeholder="الوصف العلمي"
                  value={replaceTitle}
                  onChange={(e) => setReplaceTitle(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-amber-300 bg-white dark:bg-slate-900"
                />
                <input
                  type="number"
                  placeholder="سعر الكشف EGP"
                  value={replaceConsult}
                  onChange={(e) => setReplaceConsult(Number(e.target.value))}
                  className="px-3 py-2 rounded-xl border border-amber-300 bg-white dark:bg-slate-900"
                />
                <input
                  type="number"
                  placeholder="سعر الاستشارة EGP"
                  value={replaceFollow}
                  onChange={(e) => setReplaceFollow(Number(e.target.value))}
                  className="px-3 py-2 rounded-xl border border-amber-300 bg-white dark:bg-slate-900"
                />
              </div>
              <div className="flex gap-2">
                <button type="submit" className="px-4 py-2 rounded-xl bg-amber-600 text-white font-bold">
                  تأكيد التبديل الآن
                </button>
                <button
                  type="button"
                  onClick={() => setReplaceTarget(null)}
                  className="px-4 py-2 rounded-xl bg-slate-200 dark:bg-slate-800 font-bold"
                >
                  إلغاء
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {eff.multiDoctor && (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  try {
                    const spec = data.specialties.find((s) => s.id === docForm.specialtyId);
                    await api.saveDoctor({
                      ...docForm,
                      sector: spec?.sector === 'vet' ? 'vet' : 'human',
                    });
                    setDocForm({ ...docForm, nameAr: '' });
                    await onRefresh();
                    notify('تمت إضافة الطبيب الجديد.');
                  } catch (error) {
                    fail(error);
                  }
                }}
                className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3 text-xs h-fit"
              >
                <h3 className="font-black text-base">إضافة طبيب جديد</h3>
                <input
                  required
                  placeholder="اسم الطبيب"
                  value={docForm.nameAr}
                  onChange={(e) => setDocForm({ ...docForm, nameAr: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                />
                <select
                  value={docForm.rankAr}
                  onChange={(e) => setDocForm({ ...docForm, rankAr: e.target.value as DoctorRank })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-bold"
                >
                  {DOCTOR_RANKS.map((r) => (
                    <option key={r} value={r}>الدرجة: {r}</option>
                  ))}
                </select>
                <input
                  required
                  placeholder="اللقب والوصف العلمي"
                  value={docForm.titleAr}
                  onChange={(e) => setDocForm({ ...docForm, titleAr: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                />
                <select
                  value={docForm.specialtyId}
                  onChange={(e) => setDocForm({ ...docForm, specialtyId: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-bold"
                >
                  {data.specialties.map((s) => (
                    <option key={s.id} value={s.id}>{s.nameAr}</option>
                  ))}
                </select>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block mb-1 font-bold">سعر الكشف EGP</label>
                    <input
                      type="number"
                      value={docForm.consultationPrice}
                      onChange={(e) => setDocForm({ ...docForm, consultationPrice: Number(e.target.value) })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                    />
                  </div>
                  <div>
                    <label className="block mb-1 font-bold">سعر الاستشارة EGP</label>
                    <input
                      type="number"
                      value={docForm.followupPrice}
                      onChange={(e) => setDocForm({ ...docForm, followupPrice: Number(e.target.value) })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                    />
                  </div>
                </div>
                <button type="submit" className="w-full py-2.5 rounded-xl bg-teal-600 text-white font-bold">
                  حفظ وإضافة الطبيب
                </button>
              </form>
            )}

            <div className={`${eff.multiDoctor ? 'lg:col-span-2' : 'lg:col-span-3'} space-y-2.5`}>
              {data.doctors.map((d) => {
                const sp = data.specialties.find((s) => s.id === d.specialtyId);
                return (
                  <div
                    key={d.id}
                    className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 flex flex-wrap items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <div className="font-extrabold text-sm">
                        {d.nameAr}{' '}
                        <span className="px-2 py-0.5 rounded-lg bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-300 text-[10px]">
                          {d.rankAr || 'استشاري'}
                        </span>
                      </div>
                      <div className="text-slate-500">
                        {d.titleAr} • {sp?.nameAr} • كشف: <strong>{d.consultationPrice} EGP</strong> / إعادة:{' '}
                        <strong>{d.followupPrice} EGP</strong>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setReplaceTarget(d);
                          setReplaceName('');
                          setReplaceTitle(d.titleAr);
                          setReplaceRank(d.rankAr || 'استشاري');
                          setReplaceConsult(d.consultationPrice);
                          setReplaceFollow(d.followupPrice);
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-300 font-bold"
                      >
                        <ArrowLeftRight className="w-3.5 h-3.5" /> تبديل طبيب
                      </button>
                      {data.doctors.length > 1 && (
                        <button
                          type="button"
                          onClick={async () => {
                            await api.deleteDoctor(d.id);
                            await onRefresh();
                            notify('تم حذف الطبيب.');
                          }}
                          className="p-1.5 rounded-xl text-rose-500 hover:bg-rose-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 4. FULL PRICING MANAGEMENT (EGP) */}
      {subTab === 'pricing' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {eff.doctors && (
              <button
                type="button"
                onClick={() => setPriceTab('doctors')}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold ${priceTab === 'doctors' ? 'bg-teal-600 text-white' : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800'}`}
              >
                أسعار الأطباء
              </button>
            )}
            {eff.hospital && (
              <button
                type="button"
                onClick={() => setPriceTab('hospital')}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold ${priceTab === 'hospital' ? 'bg-cyan-700 text-white' : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800'}`}
              >
                أسعار المستشفى
              </button>
            )}
            {eff.lab && (
              <button
                type="button"
                onClick={() => setPriceTab('lab')}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold ${priceTab === 'lab' ? 'bg-sky-600 text-white' : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800'}`}
              >
                أسعار التحاليل
              </button>
            )}
            {eff.radiology && (
              <button
                type="button"
                onClick={() => setPriceTab('radiology')}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold ${priceTab === 'radiology' ? 'bg-indigo-600 text-white' : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800'}`}
              >
                أسعار الأشعة
              </button>
            )}
            {eff.dialysis && (
              <button
                type="button"
                onClick={() => setPriceTab('dialysis')}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold ${priceTab === 'dialysis' ? 'bg-rose-600 text-white' : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800'}`}
              >
                أسعار الغسيل الكلوي
              </button>
            )}
            {eff.vet && (
              <button
                type="button"
                onClick={() => setPriceTab('vet')}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold ${priceTab === 'vet' ? 'bg-amber-600 text-white' : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800'}`}
              >
                أسعار البيطري
              </button>
            )}
          </div>

          {priceTab === 'doctors' && eff.doctors && (
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-2">
              {data.doctors.map((d) => (
                <div key={d.id} className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-xs">
                  <div className="font-bold">{d.nameAr}</div>
                  <div className="flex items-center gap-2">
                    <span>كشف:</span>
                    <input
                      type="number"
                      defaultValue={d.consultationPrice}
                      onBlur={async (e) => {
                        const val = Number(e.target.value);
                        if (val !== d.consultationPrice) {
                          await api.saveDoctor({ id: d.id, consultationPrice: val });
                          await onRefresh();
                          notify(`تم تحديث سعر كشف ${d.nameAr} إلى ${val} EGP`);
                        }
                      }}
                      className="w-24 px-2 py-1 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 font-bold"
                    />
                    <span>إعادة:</span>
                    <input
                      type="number"
                      defaultValue={d.followupPrice}
                      onBlur={async (e) => {
                        const val = Number(e.target.value);
                        if (val !== d.followupPrice) {
                          await api.saveDoctor({ id: d.id, followupPrice: val });
                          await onRefresh();
                          notify(`تم تحديث سعر إعادة ${d.nameAr} إلى ${val} EGP`);
                        }
                      }}
                      className="w-24 px-2 py-1 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 font-bold"
                    />
                    <span>EGP</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {priceTab === 'hospital' && eff.hospital && (
            <div className="space-y-4">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await api.saveHospitalService(newHosp);
                  setNewHosp({ ...newHosp, nameAr: '' });
                  await onRefresh();
                  notify('تمت إضافة خدمة المستشفى الجديدة.');
                }}
                className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs"
              >
                <input
                  required
                  placeholder="اسم الغرفة / الوحدة / الإجراء"
                  value={newHosp.nameAr}
                  onChange={(e) => setNewHosp({ ...newHosp, nameAr: e.target.value })}
                  className="sm:col-span-2 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                />
                <input
                  type="number"
                  required
                  placeholder="السعر EGP"
                  value={newHosp.priceEgp}
                  onChange={(e) => setNewHosp({ ...newHosp, priceEgp: Number(e.target.value) })}
                  className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                />
                <button type="submit" className="px-3 py-2 rounded-xl bg-cyan-700 text-white font-bold">
                  + إضافة خدمة مستشفى
                </button>
              </form>
              <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-2">
                {data.hospitalServices.map((h) => (
                  <div key={h.id} className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-xs">
                    <strong>{h.nameAr}</strong>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        defaultValue={h.priceEgp}
                        onBlur={async (e) => {
                          const val = Number(e.target.value);
                          if (val !== h.priceEgp) {
                            await api.saveHospitalService({ id: h.id, priceEgp: val });
                            await onRefresh();
                            notify(`تم تحديث سعر (${h.nameAr}) إلى ${val} EGP`);
                          }
                        }}
                        className="w-24 px-2 py-1 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 font-bold"
                      />
                      <span>EGP</span>
                      <button
                        type="button"
                        onClick={async () => {
                          await api.deleteHospitalService(h.id);
                          await onRefresh();
                        }}
                        className="text-rose-500 p-1"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {priceTab === 'lab' && eff.lab && (
            <div className="space-y-4">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await api.saveLabTest(newLab);
                  setNewLab({ ...newLab, code: '', nameAr: '' });
                  await onRefresh();
                  notify('تمت إضافة التحليل الجديد.');
                }}
                className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 grid grid-cols-1 sm:grid-cols-5 gap-2 text-xs"
              >
                <input
                  required
                  placeholder="اسم التحليل"
                  value={newLab.nameAr}
                  onChange={(e) => setNewLab({ ...newLab, nameAr: e.target.value })}
                  className="sm:col-span-2 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                />
                <select
                  value={newLab.category}
                  onChange={(e) => setNewLab({ ...newLab, category: e.target.value as LabCategory })}
                  className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                >
                  {LAB_CATS.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
                <input
                  type="number"
                  required
                  value={newLab.priceEgp}
                  onChange={(e) => setNewLab({ ...newLab, priceEgp: Number(e.target.value) })}
                  className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                />
                <button type="submit" className="px-3 py-2 rounded-xl bg-sky-600 text-white font-bold">
                  + إضافة تحليل
                </button>
              </form>
              <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-2">
                {data.labTests.map((t) => (
                  <div key={t.id} className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-xs">
                    <div><strong>{t.nameAr}</strong></div>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        defaultValue={t.priceEgp}
                        onBlur={async (e) => {
                          const val = Number(e.target.value);
                          if (val !== t.priceEgp) {
                            await api.saveLabTest({ id: t.id, priceEgp: val });
                            await onRefresh();
                            notify(`تم تحديث سعر (${t.nameAr}) إلى ${val} EGP`);
                          }
                        }}
                        className="w-24 px-2 py-1 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 font-bold"
                      />
                      <span>EGP</span>
                      <button type="button" onClick={async () => { await api.deleteLabTest(t.id); await onRefresh(); }} className="text-rose-500 p-1">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {priceTab === 'radiology' && eff.radiology && (
            <div className="space-y-4">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await api.saveRadiology(newRad);
                  setNewRad({ ...newRad, code: '', nameAr: '' });
                  await onRefresh();
                  notify('تمت إضافة فحص الأشعة الجديد.');
                }}
                className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 grid grid-cols-1 sm:grid-cols-5 gap-2 text-xs"
              >
                <input
                  required
                  placeholder="اسم فحص الأشعة"
                  value={newRad.nameAr}
                  onChange={(e) => setNewRad({ ...newRad, nameAr: e.target.value })}
                  className="sm:col-span-2 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                />
                <select
                  value={newRad.tier}
                  onChange={(e) => setNewRad({ ...newRad, tier: e.target.value as RadiologyTier })}
                  className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                >
                  {RAD_TIERS.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
                <input
                  type="number"
                  required
                  value={newRad.priceEgp}
                  onChange={(e) => setNewRad({ ...newRad, priceEgp: Number(e.target.value) })}
                  className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                />
                <button type="submit" className="px-3 py-2 rounded-xl bg-indigo-600 text-white font-bold">
                  + إضافة أشعة
                </button>
              </form>
              <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-2">
                {data.radiologyExams.map((r) => (
                  <div key={r.id} className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-xs">
                    <strong>{r.nameAr}</strong>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        defaultValue={r.priceEgp}
                        onBlur={async (e) => {
                          const val = Number(e.target.value);
                          if (val !== r.priceEgp) {
                            await api.saveRadiology({ id: r.id, priceEgp: val });
                            await onRefresh();
                            notify(`تم تحديث سعر (${r.nameAr}) إلى ${val} EGP`);
                          }
                        }}
                        className="w-24 px-2 py-1 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 font-bold"
                      />
                      <span>EGP</span>
                      <button type="button" onClick={async () => { await api.deleteRadiology(r.id); await onRefresh(); }} className="text-rose-500 p-1">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {priceTab === 'dialysis' && eff.dialysis && (
            <div className="space-y-4">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await api.saveDialysis(newDia);
                  setNewDia({ ...newDia, nameAr: '' });
                  await onRefresh();
                  notify('تمت إضافة خدمة الغسيل / الرعاية.');
                }}
                className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs"
              >
                <input
                  required
                  placeholder="اسم الجلسة أو الإجراء"
                  value={newDia.nameAr}
                  onChange={(e) => setNewDia({ ...newDia, nameAr: e.target.value })}
                  className="sm:col-span-2 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                />
                <input
                  type="number"
                  required
                  value={newDia.priceEgp}
                  onChange={(e) => setNewDia({ ...newDia, priceEgp: Number(e.target.value) })}
                  className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                />
                <button type="submit" className="px-3 py-2 rounded-xl bg-rose-600 text-white font-bold">
                  + إضافة خدمة
                </button>
              </form>
              <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-2">
                {data.dialysisServices.map((s) => (
                  <div key={s.id} className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-xs">
                    <strong>{s.nameAr}</strong>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        defaultValue={s.priceEgp}
                        onBlur={async (e) => {
                          const val = Number(e.target.value);
                          if (val !== s.priceEgp) {
                            await api.saveDialysis({ id: s.id, priceEgp: val });
                            await onRefresh();
                            notify(`تم تحديث سعر (${s.nameAr}) إلى ${val} EGP`);
                          }
                        }}
                        className="w-24 px-2 py-1 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 font-bold"
                      />
                      <span>EGP</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {priceTab === 'vet' && eff.vet && (
            <div className="space-y-4">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await api.saveVetService(newVet);
                  setNewVet({ ...newVet, nameAr: '' });
                  await onRefresh();
                  notify('تمت إضافة الخدمة البيطرية.');
                }}
                className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs"
              >
                <input
                  required
                  placeholder="اسم الخدمة البيطرية"
                  value={newVet.nameAr}
                  onChange={(e) => setNewVet({ ...newVet, nameAr: e.target.value })}
                  className="sm:col-span-2 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                />
                <input
                  type="number"
                  required
                  value={newVet.priceEgp}
                  onChange={(e) => setNewVet({ ...newVet, priceEgp: Number(e.target.value) })}
                  className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                />
                <button type="submit" className="px-3 py-2 rounded-xl bg-amber-600 text-white font-bold">
                  + إضافة خدمة بيطرية
                </button>
              </form>
              <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-2">
                {data.vetServices.map((v) => (
                  <div key={v.id} className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-xs">
                    <strong>{v.nameAr}</strong>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        defaultValue={v.priceEgp}
                        onBlur={async (e) => {
                          const val = Number(e.target.value);
                          if (val !== v.priceEgp) {
                            await api.saveVetService({ id: v.id, priceEgp: val });
                            await onRefresh();
                            notify(`تم تحديث سعر (${v.nameAr}) إلى ${val} EGP`);
                          }
                        }}
                        className="w-24 px-2 py-1 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 font-bold"
                      />
                      <span>EGP</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 5. BOOKINGS QUEUE */}
      {subTab === 'bookings' && (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3">
          <h3 className="font-black text-base">قائمة الحجوزات اليومية ({bookings.length})</h3>
          <div className="space-y-2.5">
            {bookings.map((b) => (
              <div
                key={b.id}
                className="rounded-xl border border-slate-200 dark:border-slate-700 p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs"
              >
                <div>
                  <div className="font-extrabold text-sm">
                    {b.patientName} — <span dir="ltr">{b.referenceCode}</span>
                  </div>
                  <div className="text-slate-500">
                    هاتف: <span dir="ltr">{b.patientPhone}</span> • الإجمالي: <strong>{b.totalEgp} EGP</strong>
                  </div>
                  <div className="text-slate-400 mt-0.5">
                    {b.items.map((i) => `${i.serviceName} (${i.appointmentDate} ${i.startTime})`).join(' | ')}
                  </div>
                </div>
                <select
                  value={b.status}
                  onChange={async (e) => {
                    await api.updateBookingStatus(b.id, e.target.value as BookingStatus);
                    const fresh = await api.listBookings();
                    setBookings(fresh);
                    notify('تم تحديث حالة الحجز.');
                  }}
                  className="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-bold"
                >
                  <option value="pending">قيد الانتظار</option>
                  <option value="confirmed">مؤكد</option>
                  <option value="completed">مكتمل</option>
                  <option value="cancelled">ملغى</option>
                </select>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 6. USERS MANAGEMENT */}
      {subTab === 'users' && isAdminOrOwner && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                await api.createUser(newUser);
                setNewUser({ fullName: '', email: '', phone: '', role: 'staff', password: '' });
                setUsersList(await api.listUsers());
                notify('تم إنشاء الحساب الجديد بنجاح.');
              } catch (error) {
                fail(error);
              }
            }}
            className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3 text-xs h-fit"
          >
            <h3 className="font-black text-base">إنشاء مستخدم جديد</h3>
            <input
              required
              placeholder="الاسم الكامل"
              value={newUser.fullName}
              onChange={(e) => setNewUser({ ...newUser, fullName: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
            />
            <input
              required
              type="email"
              dir="ltr"
              placeholder="email@medicalplus.eg"
              value={newUser.email}
              onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
            />
            <input
              required
              dir="ltr"
              placeholder="010XXXXXXXX"
              value={newUser.phone}
              onChange={(e) => setNewUser({ ...newUser, phone: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
            />
            <select
              value={newUser.role}
              onChange={(e) => setNewUser({ ...newUser, role: e.target.value as UserRole })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-bold"
            >
              <option value="admin">إدارة المنشأة (Admin)</option>
              <option value="staff">استقبال / محاسبة / طاقم (Staff)</option>
              <option value="patient">مريض / عميل (Patient)</option>
            </select>
            <input
              required
              type="password"
              minLength={6}
              dir="ltr"
              placeholder="كلمة المرور"
              value={newUser.password}
              onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
            />
            <button type="submit" className="w-full py-2.5 rounded-xl bg-teal-600 text-white font-bold">
              إنشاء المستخدم
            </button>
          </form>

          <div className="lg:col-span-2 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-2.5">
            <h3 className="font-black text-base">حسابات النظام ({usersList.length})</h3>
            {usersList.map((u) => (
              <div
                key={u.id}
                className="rounded-xl border border-slate-200 dark:border-slate-700 p-3 flex flex-wrap items-center justify-between gap-2 text-xs"
              >
                <div>
                  <div className="font-extrabold">{u.fullName}</div>
                  <div className="text-slate-500" dir="ltr">
                    {u.email} • {u.phone} • [{u.role}]
                  </div>
                </div>
                {u.role !== 'owner' && (
                  <button
                    type="button"
                    onClick={async () => {
                      await api.deleteUser(u.id);
                      setUsersList(await api.listUsers());
                      notify('تم حذف الحساب.');
                    }}
                    className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 7. WIPE ALL DEMO DATA & RESTORE */}
      {subTab === 'wipe_reset' && isAdminOrOwner && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-2xl bg-rose-50/70 dark:bg-rose-950/30 border-2 border-rose-300 dark:border-rose-800 p-6 space-y-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-7 h-7 text-rose-600 shrink-0" />
              <div>
                <h3 className="font-black text-base text-rose-800 dark:text-rose-200">
                  مسح جميع البيانات التجريبية وتصفير السجلات (Wipe All Demo / Seed Data)
                </h3>
                <p className="text-xs text-rose-700 dark:text-rose-300 mt-1 leading-relaxed">
                  يقوم هذا الإجراء بحذف جميع الأطباء والموظفين والممرضين والمرضى والحجوزات وأصناف الصيدلية والتحاليل والأشعة التجريبية بالكامل، مع{' '}
                  <strong>الاحتفاظ بحساب المالك وحساب الإدارة الأساسي وإعدادات قفل/فتح المميزات</strong> لتبدأ بإدخال بياناتك الحقيقية من الصفر.
                </p>
              </div>
            </div>

            {wipeStep === 0 ? (
              <button
                type="button"
                onClick={() => {
                  setWipeConfirmText('');
                  setWipeStep(1);
                }}
                className="px-5 py-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-extrabold"
              >
                مسح جميع البيانات التجريبية وتصفير السجلات...
              </button>
            ) : (
              <div className="rounded-xl bg-white dark:bg-slate-900 border border-rose-300 p-4 space-y-3 text-xs">
                <div className="font-black text-rose-700 dark:text-rose-300">
                  تأكيد مزدوج: اكتب كلمة (مسح) ثم اضغط تأكيد التصفير النهائي:
                </div>
                <input
                  type="text"
                  value={wipeConfirmText}
                  onChange={(e) => setWipeConfirmText(e.target.value)}
                  placeholder="اكتب: مسح"
                  className="w-full px-3 py-2 rounded-xl border border-rose-300 bg-slate-50 dark:bg-slate-800 font-bold"
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={wipeConfirmText.trim() !== 'مسح'}
                    onClick={async () => {
                      await api.wipeDemoData();
                      setWipeStep(0);
                      setWipeConfirmText('');
                      await onRefresh();
                      notify('تم مسح جميع البيانات التجريبية وتصفير السجلات بالكامل! القاعدة الآن جاهزة لإدخال بياناتك الحقيقية.');
                    }}
                    className="px-4 py-2 rounded-xl bg-rose-700 hover:bg-rose-800 disabled:bg-slate-300 text-white font-extrabold"
                  >
                    تأكيد التصفير النهائي الآن
                  </button>
                  <button
                    type="button"
                    onClick={() => setWipeStep(0)}
                    className="px-4 py-2 rounded-xl bg-slate-200 dark:bg-slate-800 font-bold"
                  >
                    إلغاء
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4 h-fit">
            <h3 className="font-black text-base flex items-center gap-2">
              <RotateCcw className="w-5 h-5 text-teal-600" />
              استعادة بيانات عرض تجريبية
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              إذا أردت إعادة تعبئة المنظومة بالبيانات المصرية الافتراضية الكاملة لأغراض العرض أو التجربة (مع الحفاظ على إعدادات المالك الحالية)، اضغط الزر أدناه.
            </p>
            <button
              type="button"
              onClick={async () => {
                await api.restoreDemoData();
                await onRefresh();
                notify('تمت استعادة بيانات العرض التجريبية بنجاح.');
              }}
              className="px-5 py-3 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-extrabold inline-flex items-center gap-2"
            >
              <RotateCcw className="w-4 h-4" />
              استعادة بيانات عرض تجريبية
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
