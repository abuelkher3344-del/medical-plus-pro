import React, { useState } from 'react';
import { CheckCircle2, Edit3, Save, Trash2, Users } from 'lucide-react';
import { api } from '../services/api';
import { STAFF_JOB_TITLES } from '../services/seedData';
import type { BootstrapData, StaffDivision, StaffJobTitle, StaffMember, UserAccount } from '../types';

interface StaffHrDivisionViewProps {
  data: BootstrapData;
  user: UserAccount | null;
  onRefresh: () => Promise<void>;
}

const DIVISIONS: Array<{ id: StaffDivision; label: string }> = [
  { id: 'admin', label: 'الإدارة والاستقبال والحسابات' },
  { id: 'hospital', label: 'قسم المستشفى' },
  { id: 'clinics', label: 'العيادات الخارجية' },
  { id: 'nursing', label: 'قسم التمريض' },
  { id: 'pharmacy', label: 'قسم الصيدلية' },
  { id: 'security', label: 'الأمن والبوابات' },
  { id: 'lab', label: 'معمل التحاليل' },
  { id: 'radiology', label: 'قسم الأشعة' },
];

export const StaffHrDivisionView: React.FC<StaffHrDivisionViewProps> = ({
  data,
  user,
  onRefresh,
}) => {
  const [filterJob, setFilterJob] = useState<string>('all');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [fullName, setFullName] = useState('');
  const [nationalId, setNationalId] = useState('');
  const [jobTitle, setJobTitle] = useState<StaffJobTitle>('موظف استقبال');
  const [division, setDivision] = useState<StaffDivision>('admin');
  const [departmentOrGate, setDepartmentOrGate] = useState('الاستقبال الرئيسي');
  const [branchId, setBranchId] = useState(data.branches[0]?.id || 'br-maadi');
  const [phone, setPhone] = useState('');
  const [shiftHours, setShiftHours] = useState('صباحي 09:00 - 17:00');
  const [isActive, setIsActive] = useState(true);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const canAdmin = user && (user.role === 'owner' || user.role === 'admin');
  const filtered = data.staffMembers.filter((s) =>
    filterJob === 'all' ? true : s.jobTitle === filterJob
  );

  const resetForm = () => {
    setEditingId(null);
    setFullName('');
    setNationalId('');
    setJobTitle('موظف استقبال');
    setDivision('admin');
    setDepartmentOrGate('الاستقبال الرئيسي');
    setPhone('');
    setShiftHours('صباحي 09:00 - 17:00');
    setIsActive(true);
    setLoginEmail('');
    setLoginPassword('');
  };

  const startEdit = (s: StaffMember) => {
    setEditingId(s.id);
    setFullName(s.fullName);
    setNationalId(s.nationalId);
    setJobTitle(s.jobTitle);
    setDivision(s.division);
    setDepartmentOrGate(s.departmentOrGate);
    setBranchId(s.branchId);
    setPhone(s.phone);
    setShiftHours(s.shiftHours);
    setIsActive(s.isActive);
    setLoginEmail(s.loginEmail);
    setLoginPassword('');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr('');
    setMsg('');
    try {
      await api.saveStaffMember({
        id: editingId || undefined,
        fullName,
        nationalId,
        jobTitle,
        division,
        departmentOrGate,
        branchId,
        phone,
        shiftHours,
        isActive,
        loginEmail,
        loginPassword: loginPassword || undefined,
      });
      resetForm();
      await onRefresh();
      setMsg(editingId ? 'تم تعديل وحفظ بيانات الموظف بنجاح.' : 'تم تسجيل وحفظ الموظف بنجاح.');
    } catch (error) {
      setErr(error instanceof Error ? error.message : 'تعذر حفظ البيانات.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-black flex items-center gap-2">
            <Users className="w-5 h-5 text-teal-600" />
            قسم الموظفين والإداريين وشؤون العاملين ({data.staffMembers.length})
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            تسجيل كامل للموظفين والممرضين والإداريين والأمن بالرقم القومي (14 رقماً) والقائمة الشاملة للـ 30 وظيفة.
          </p>
        </div>
        <select
          value={filterJob}
          onChange={(e) => setFilterJob(e.target.value)}
          className="px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold"
        >
          <option value="all">تصفية حسب الوظيفة (الكل)</option>
          {STAFF_JOB_TITLES.map((j) => (
            <option key={j} value={j}>{j}</option>
          ))}
        </select>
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
        {canAdmin && (
          <form
            onSubmit={handleSave}
            className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3 text-xs h-fit"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-black text-base">
                {editingId ? 'تعديل بيانات موظف' : 'تسجيل موظف / ممرض جديد'}
              </h3>
              {editingId && (
                <button type="button" onClick={resetForm} className="text-rose-600 font-bold">
                  إلغاء التعديل
                </button>
              )}
            </div>

            <div>
              <label className="font-bold block mb-1">الاسم الكامل *</label>
              <input
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="الاسم الرباعي"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
              />
            </div>

            <div>
              <label className="font-bold block mb-1">رقم البطاقة الشخصية / الرقم القومي (14 رقماً) *</label>
              <input
                required
                dir="ltr"
                maxLength={14}
                value={nationalId}
                onChange={(e) => setNationalId(e.target.value)}
                placeholder="29501010101234"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-bold"
              />
            </div>

            <div>
              <label className="font-bold block mb-1">المهنة / الوظيفة (30 وظيفة شاملة) *</label>
              <select
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value as StaffJobTitle)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-bold"
              >
                {STAFF_JOB_TITLES.map((j) => (
                  <option key={j} value={j}>{j}</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="font-bold block mb-1">القطاع</label>
                <select
                  value={division}
                  onChange={(e) => setDivision(e.target.value as StaffDivision)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                >
                  {DIVISIONS.map((d) => (
                    <option key={d.id} value={d.id}>{d.label}</option>
                  ))}
                </select>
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
            </div>

            <div>
              <label className="font-bold block mb-1">القسم / العيادة / البوابة التابع لها *</label>
              <input
                required
                value={departmentOrGate}
                onChange={(e) => setDepartmentOrGate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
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
                <label className="font-bold block mb-1">حالة الحساب</label>
                <select
                  value={isActive ? 'active' : 'suspended'}
                  onChange={(e) => setIsActive(e.target.value === 'active')}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-bold"
                >
                  <option value="active">نشط</option>
                  <option value="suspended">موقوف</option>
                </select>
              </div>
            </div>

            <div>
              <label className="font-bold block mb-1">مواعيد / وردية العمل *</label>
              <input
                required
                value={shiftHours}
                onChange={(e) => setShiftHours(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
              />
            </div>

            {!editingId && (
              <div className="pt-2 border-t border-slate-200 dark:border-slate-700 space-y-2">
                <div className="font-bold text-slate-500">بيانات دخول اختيارية للموظف:</div>
                <input
                  type="email"
                  dir="ltr"
                  placeholder="staff@medicalplus.eg"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                />
                <input
                  type="password"
                  dir="ltr"
                  placeholder="كلمة مرور الحساب (اختياري)"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                />
              </div>
            )}

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-extrabold flex items-center justify-center gap-1.5"
            >
              <Save className="w-4 h-4" /> حفظ بيانات الموظف
            </button>
          </form>
        )}

        <div className={`${canAdmin ? 'lg:col-span-2' : 'lg:col-span-3'} space-y-2.5 h-fit`}>
          {filtered.map((s) => (
            <div
              key={s.id}
              className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 flex flex-wrap items-center justify-between gap-3 text-xs shadow-sm"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <strong className="text-sm">{s.fullName}</strong>
                  <span className="px-2 py-0.5 rounded-lg bg-teal-50 dark:bg-teal-950 text-teal-700 dark:text-teal-300 font-bold">
                    {s.jobTitle}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                      s.isActive
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-rose-100 text-rose-800'
                    }`}
                  >
                    {s.isActive ? 'نشط' : 'موقوف'}
                  </span>
                </div>
                <div className="text-slate-500">
                  {s.departmentOrGate} • هاتف: <span dir="ltr">{s.phone}</span> • الوردية: {s.shiftHours}
                </div>
                {canAdmin && (
                  <div className="text-slate-400" dir="ltr">
                    الرقم القومي: <strong>{s.nationalId}</strong>
                    {s.loginEmail ? ` • ${s.loginEmail}` : ''}
                  </div>
                )}
              </div>

              {canAdmin && (
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => startEdit(s)}
                    className="p-2 rounded-xl text-teal-600 hover:bg-teal-50"
                    title="تعديل"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await api.deleteStaffMember(s.id);
                      await onRefresh();
                      setMsg('تم حذف سجل الموظف.');
                    }}
                    className="p-2 rounded-xl text-rose-500 hover:bg-rose-50"
                    title="حذف"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          ))}
          {filtered.length === 0 && (
            <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center text-xs text-slate-500">
              لا توجد سجلات موظفين مطابقة حالياً.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
