import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  KeyRound,
  LogIn,
  LogOut,
  Printer,
  Shield,
  UserPlus,
} from 'lucide-react';
import { PrintableInvoiceA4 } from '../components/PrintableInvoiceA4';
import { api } from '../services/api';
import { STAFF_JOB_TITLES } from '../services/seedData';
import type { Booking, BootstrapData, StaffJobTitle, UserAccount } from '../types';

interface AuthAccountsViewProps {
  data: BootstrapData;
  user: UserAccount | null;
  onAuthChange: () => Promise<void>;
}

const DEMO_ACCOUNTS = [
  {
    roleLabel: 'مالك المنظومة (Owner)',
    email: 'owner@medicalplus.eg',
    password: 'Owner@MP2026!',
    badge: 'صلاحية كاملة + بوابة قفل المميزات',
  },
  {
    roleLabel: 'إدارة المنشأة (Admin)',
    email: 'admin@medicalplus.eg',
    password: 'Admin@MP2026!',
    badge: 'إدارة كل القطاعات والموظفين والأسعار',
  },
  {
    roleLabel: 'استقبال ومحاسبة (Staff)',
    email: 'reception@medicalplus.eg',
    password: 'Staff@MP2026!',
    badge: 'الحجوزات والصيدلية والأمن والطباعة A4',
  },
  {
    roleLabel: 'مريض تجريبي (Patient)',
    email: 'patient@medicalplus.eg',
    password: 'Patient@MP2026!',
    badge: 'حجز ومتابعة المواعيد',
  },
];

export const AuthAccountsView: React.FC<AuthAccountsViewProps> = ({
  data,
  user,
  onAuthChange,
}) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [accountType, setAccountType] = useState<'patient' | 'staff'>('patient');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [nationalId, setNationalId] = useState('');
  const [jobTitle, setJobTitle] = useState<StaffJobTitle>('موظف استقبال');
  const [departmentOrGate, setDepartmentOrGate] = useState('الاستقبال الرئيسي');
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [curPass, setCurPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [myBookings, setMyBookings] = useState<Booking[]>([]);
  const [printBooking, setPrintBooking] = useState<Booking | null>(null);

  useEffect(() => {
    if (user) {
      api.listBookings().then(setMyBookings).catch(() => setMyBookings([]));
    } else {
      setMyBookings([]);
    }
  }, [user?.id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    try {
      if (mode === 'login') {
        await api.login(email, password);
      } else {
        await api.register({
          fullName,
          email,
          phone,
          password,
          accountType,
          nationalId: accountType === 'staff' ? nationalId : undefined,
          jobTitle: accountType === 'staff' ? jobTitle : undefined,
          departmentOrGate: accountType === 'staff' ? departmentOrGate : undefined,
        });
      }
      await onAuthChange();
      setSuccessMsg('تم تسجيل الدخول بنجاح!');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'فشل تسجيل الدخول.');
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    try {
      await api.changePassword(curPass, newPass);
      setCurPass('');
      setNewPass('');
      setSuccessMsg('تم تغيير كلمة المرور بنجاح.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'تعذر تغيير كلمة المرور.');
    }
  };

  if (user) {
    return (
      <div className="space-y-6">
        <div className="no-print rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 text-xs font-extrabold">
              <Shield className="w-4 h-4" />
              <span>حساب نشط — {user.role.toUpperCase()}</span>
            </div>
            <h2 className="text-xl font-black">{user.fullName}</h2>
            <p className="text-xs text-slate-500">
              {user.email} • هاتف: <span dir="ltr">{user.phone}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={async () => {
              api.logout();
              await onAuthChange();
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold"
          >
            <LogOut className="w-4 h-4" />
            تسجيل الخروج
          </button>
        </div>

        {printBooking && (
          <div className="space-y-3">
            <div className="no-print flex justify-between items-center">
              <span className="text-xs font-bold">معاينة الفاتورة A4</span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-3 py-1.5 rounded-xl bg-teal-600 text-white text-xs font-bold"
                >
                  طباعة A4
                </button>
                <button
                  type="button"
                  onClick={() => setPrintBooking(null)}
                  className="px-3 py-1.5 rounded-xl bg-slate-200 dark:bg-slate-800 text-xs font-bold"
                >
                  إغلاق
                </button>
              </div>
            </div>
            <PrintableInvoiceA4
              booking={printBooking}
              facility={data.facility}
              branches={data.branches}
            />
          </div>
        )}

        <div className="no-print grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form
            onSubmit={handleChangePassword}
            className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3 h-fit"
          >
            <h3 className="font-black text-sm flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-teal-600" />
              تغيير كلمة المرور
            </h3>
            {errorMsg && <div className="text-xs font-bold text-rose-600">{errorMsg}</div>}
            {successMsg && <div className="text-xs font-bold text-emerald-600">{successMsg}</div>}
            <input
              type="password"
              required
              value={curPass}
              onChange={(e) => setCurPass(e.target.value)}
              placeholder="كلمة المرور الحالية"
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
            />
            <input
              type="password"
              required
              minLength={6}
              value={newPass}
              onChange={(e) => setNewPass(e.target.value)}
              placeholder="كلمة المرور الجديدة (6 أحرف فأكثر)"
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold"
            >
              تحديث كلمة المرور
            </button>
          </form>

          <div className="lg:col-span-2 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3">
            <h3 className="font-black text-sm">حجوزاتي السابقة والحالية ({myBookings.length})</h3>
            {myBookings.length === 0 ? (
              <p className="text-xs text-slate-500">لا توجد حجوزات مسجلة لهذا الحساب بعد.</p>
            ) : (
              <div className="space-y-3">
                {myBookings.map((b) => (
                  <div
                    key={b.id}
                    className="rounded-xl border border-slate-200 dark:border-slate-700 p-3.5 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div className="text-xs space-y-1">
                      <div className="font-black">
                        <span dir="ltr">{b.referenceCode}</span> — {b.totalEgp} EGP
                      </div>
                      <div className="text-slate-500">
                        {b.items.map((i) => `${i.serviceName} (${i.appointmentDate} ${i.startTime})`).join(' | ')}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setPrintBooking(b)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-teal-50 dark:bg-teal-950 text-teal-700 dark:text-teal-300 text-xs font-bold"
                    >
                      <Printer className="w-3.5 h-3.5" /> طباعة A4
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
        <div className="flex gap-2 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
          <button
            type="button"
            onClick={() => setMode('login')}
            className={`flex-1 py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 ${
              mode === 'login' ? 'bg-white dark:bg-slate-900 text-teal-700 shadow-sm' : ''
            }`}
          >
            <LogIn className="w-4 h-4" /> تسجيل الدخول
          </button>
          <button
            type="button"
            onClick={() => setMode('register')}
            className={`flex-1 py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 ${
              mode === 'register' ? 'bg-white dark:bg-slate-900 text-teal-700 shadow-sm' : ''
            }`}
          >
            <UserPlus className="w-4 h-4" /> إنشاء حساب (مريض / موظف)
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          {errorMsg && (
            <div className="rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 p-3 text-xs font-bold text-rose-700 dark:text-rose-300">
              {errorMsg}
            </div>
          )}
          {successMsg && (
            <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 p-3 text-xs font-bold text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" /> {successMsg}
            </div>
          )}

          {mode === 'register' && (
            <>
              <div className="flex gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => setAccountType('patient')}
                  className={`flex-1 py-2 rounded-xl border font-bold ${
                    accountType === 'patient'
                      ? 'bg-teal-600 text-white border-teal-600'
                      : 'border-slate-300 dark:border-slate-700'
                  }`}
                >
                  حساب مريض / عميل
                </button>
                <button
                  type="button"
                  onClick={() => setAccountType('staff')}
                  className={`flex-1 py-2 rounded-xl border font-bold ${
                    accountType === 'staff'
                      ? 'bg-teal-600 text-white border-teal-600'
                      : 'border-slate-300 dark:border-slate-700'
                  }`}
                >
                  تسجيل موظف / تمريض
                </button>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold">الاسم الكامل *</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                />
              </div>

              {accountType === 'staff' && (
                <>
                  <div className="space-y-1">
                    <label className="text-xs font-bold">رقم البطاقة الشخصية (14 رقماً) *</label>
                    <input
                      type="text"
                      required
                      dir="ltr"
                      maxLength={14}
                      value={nationalId}
                      onChange={(e) => setNationalId(e.target.value)}
                      placeholder="29501010101234"
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <label className="text-xs font-bold">المهنة / الوظيفة *</label>
                      <select
                        value={jobTitle}
                        onChange={(e) => setJobTitle(e.target.value as StaffJobTitle)}
                        className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold"
                      >
                        {STAFF_JOB_TITLES.map((j) => (
                          <option key={j} value={j}>{j}</option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold">القسم / البوابة *</label>
                      <input
                        type="text"
                        required
                        value={departmentOrGate}
                        onChange={(e) => setDepartmentOrGate(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                      />
                    </div>
                  </div>
                </>
              )}

              <div className="space-y-1">
                <label className="text-xs font-bold">رقم الهاتف المصري *</label>
                <input
                  type="tel"
                  required
                  dir="ltr"
                  placeholder="010XXXXXXXX"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                />
              </div>
            </>
          )}

          <div className="space-y-1">
            <label className="text-xs font-bold">البريد الإلكتروني *</label>
            <input
              type="email"
              required
              dir="ltr"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@medicalplus.eg"
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold">كلمة المرور *</label>
            <input
              type="password"
              required
              dir="ltr"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-extrabold text-sm"
          >
            {mode === 'login' ? 'دخول للحساب' : 'حفظ وإنشاء الحساب'}
          </button>
        </form>
      </div>

      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
        <div>
          <h3 className="font-black text-base">حسابات الدخول الجاهزة (للتجربة والعرض الفوري)</h3>
          <p className="text-xs text-slate-500 mt-1">
            اضغط على أي حساب لتعبئة بياناته تلقائياً، ثم اضغط "دخول للحساب".
          </p>
        </div>
        <div className="space-y-2.5">
          {DEMO_ACCOUNTS.map((acc) => (
            <button
              key={acc.email}
              type="button"
              onClick={() => {
                setMode('login');
                setEmail(acc.email);
                setPassword(acc.password);
              }}
              className="w-full text-right rounded-xl border border-slate-200 dark:border-slate-700 hover:border-teal-500 p-3.5 bg-slate-50 dark:bg-slate-800/60 transition"
            >
              <div className="flex items-center justify-between gap-2">
                <strong className="text-sm">{acc.roleLabel}</strong>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-lg bg-teal-100 dark:bg-teal-950 text-teal-800 dark:text-teal-300">
                  {acc.badge}
                </span>
              </div>
              <div className="text-xs text-slate-500 mt-1 flex flex-wrap gap-3" dir="ltr">
                <span>Email: <strong>{acc.email}</strong></span>
                <span>Pass: <strong>{acc.password}</strong></span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
