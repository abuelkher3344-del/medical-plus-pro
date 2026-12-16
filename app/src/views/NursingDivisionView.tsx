import React, { useState } from 'react';
import { CheckCircle2, HeartHandshake, Save, Trash2, UserPlus } from 'lucide-react';
import { api } from '../services/api';
import type { BootstrapData, StaffJobTitle, UserAccount } from '../types';

interface NursingDivisionViewProps {
  data: BootstrapData;
  user: UserAccount | null;
  onRefresh: () => Promise<void>;
}

const NURSING_JOBS: StaffJobTitle[] = [
  'رئيس تمريض',
  'مشرف تمريض',
  'ممرض',
  'ممرضة',
  'فني تمريض',
  'مساعد تمريض',
];

export const NursingDivisionView: React.FC<NursingDivisionViewProps> = ({
  data,
  user,
  onRefresh,
}) => {
  const [fullName, setFullName] = useState('');
  const [nationalId, setNationalId] = useState('');
  const [jobTitle, setJobTitle] = useState<StaffJobTitle>('ممرضة');
  const [departmentOrGate, setDepartmentOrGate] = useState('العيادات الخارجية');
  const [branchId, setBranchId] = useState(data.branches[0]?.id || 'br-maadi');
  const [phone, setPhone] = useState('');
  const [shiftHours, setShiftHours] = useState('صباحي 09:00 - 17:00');
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const canEdit = user && (user.role === 'owner' || user.role === 'admin');
  const nursesList = data.staffMembers.filter((s) => s.division === 'nursing');

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr('');
    setMsg('');
    try {
      await api.saveStaffMember({
        fullName,
        nationalId,
        jobTitle,
        division: 'nursing',
        departmentOrGate,
        branchId,
        phone,
        shiftHours,
        isActive: true,
      });
      setFullName('');
      setNationalId('');
      setPhone('');
      await onRefresh();
      setMsg('تم حفظ بيانات الممرض / الممرضة بنجاح في قاعدة البيانات.');
    } catch (error) {
      setErr(error instanceof Error ? error.message : 'تعذر الحفظ.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-black flex items-center gap-2">
            <HeartHandshake className="w-5 h-5 text-emerald-600" />
            قسم التمريض ورعاية المرضى ({nursesList.length})
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            سجل كامل للممرضين والممرضات وفنيي التمريض بأرقام البطاقات الشخصية والورديات والأقسام.
          </p>
        </div>
      </div>

      {msg && (
        <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 p-3 text-xs font-bold text-emerald-800 dark:text-emerald-200 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" /> {msg}
        </div>
      )}
      {err && (
        <div className="rounded-2xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 p-3 text-xs font-bold text-rose-700 dark:text-rose-300">
          {err}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {canEdit && (
          <form
            onSubmit={handleSave}
            className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3 text-xs h-fit"
          >
            <h3 className="font-black text-base flex items-center gap-1.5">
              <UserPlus className="w-4 h-4 text-emerald-600" />
              تسجيل ممرض / ممرضة جديد
            </h3>
            <div>
              <label className="font-bold block mb-1">الاسم الكامل *</label>
              <input
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="الاسم الثلاثي"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="font-bold block mb-1">رقم البطاقة الشخصية (14 رقماً) *</label>
              <input
                required
                dir="ltr"
                maxLength={14}
                value={nationalId}
                onChange={(e) => setNationalId(e.target.value)}
                placeholder="29501010101234"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="font-bold block mb-1">الوظيفة التمريضية *</label>
              <select
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value as StaffJobTitle)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-bold"
              >
                {NURSING_JOBS.map((j) => (
                  <option key={j} value={j}>{j}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="font-bold block mb-1">القسم / الوحدة</label>
              <input
                required
                value={departmentOrGate}
                onChange={(e) => setDepartmentOrGate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="font-bold block mb-1">الفرع</label>
              <select
                value={branchId}
                onChange={(e) => setBranchId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
              >
                {data.branches.map((b) => (
                  <option key={b.id} value={b.id}>{b.nameAr}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="font-bold block mb-1">رقم الهاتف المصري *</label>
              <input
                required
                dir="ltr"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="010XXXXXXXX"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="font-bold block mb-1">مواعيد الوردية</label>
              <input
                required
                value={shiftHours}
                onChange={(e) => setShiftHours(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold flex items-center justify-center gap-1.5"
            >
              <Save className="w-4 h-4" /> حفظ بيانات التمريض
            </button>
          </form>
        )}

        <div className={`${canEdit ? 'lg:col-span-2' : 'lg:col-span-3'} grid grid-cols-1 sm:grid-cols-2 gap-3 h-fit`}>
          {nursesList.map((n) => (
            <div
              key={n.id}
              className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 flex items-start justify-between gap-2 text-xs shadow-sm"
            >
              <div className="space-y-1">
                <div className="font-black text-sm">{n.fullName}</div>
                <span className="inline-block px-2 py-0.5 rounded-lg bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-bold">
                  {n.jobTitle}
                </span>
                <div className="text-slate-500">القسم: {n.departmentOrGate}</div>
                <div className="text-slate-500">
                  الهاتف: <span dir="ltr">{n.phone}</span> • الوردية: {n.shiftHours}
                </div>
                {canEdit && (
                  <div className="text-slate-400" dir="ltr">
                    ID: {n.nationalId}
                  </div>
                )}
              </div>
              {canEdit && (
                <button
                  type="button"
                  onClick={async () => {
                    await api.deleteStaffMember(n.id);
                    await onRefresh();
                    setMsg('تم حذف سجل التمريض.');
                  }}
                  className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          ))}
          {nursesList.length === 0 && (
            <div className="col-span-full rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center text-xs text-slate-500">
              لا توجد سجلات تمريض مسجلة حالياً.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
