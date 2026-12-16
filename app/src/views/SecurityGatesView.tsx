import React, { useState } from 'react';
import { CheckCircle2, Plus, Save, Shield, Trash2 } from 'lucide-react';
import { api } from '../services/api';
import type { BootstrapData, StaffJobTitle, UserAccount } from '../types';

interface SecurityGatesViewProps {
  data: BootstrapData;
  user: UserAccount | null;
  onRefresh: () => Promise<void>;
}

const GATES = [
  'البوابة الرئيسية (بوابة 1)',
  'بوابة الطوارئ والإسعاف (بوابة 2)',
  'بوابة العيادات الخارجية',
  'بوابة الجراج والمخازن',
];

export const SecurityGatesView: React.FC<SecurityGatesViewProps> = ({
  data,
  user,
  onRefresh,
}) => {
  const [gateName, setGateName] = useState(GATES[0]);
  const [guardName, setGuardName] = useState('');
  const [visitorOrPlate, setVisitorOrPlate] = useState('');
  const [logType, setLogType] = useState<'دخول' | 'خروج' | 'بلاغ أمني'>('دخول');
  const [notes, setNotes] = useState('');

  // Quick Add Security Guard
  const [gName, setGName] = useState('');
  const [gNid, setGNid] = useState('');
  const [gRole, setGRole] = useState<StaffJobTitle>('فرد أمن');
  const [gGate, setGGate] = useState(GATES[0]);
  const [gPhone, setGPhone] = useState('');
  const [gShift, setGShift] = useState('نوبة أ 08:00 - 20:00');
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const guards = data.staffMembers.filter((s) => s.division === 'security');
  const canLog = user && (user.role === 'owner' || user.role === 'admin' || user.role === 'staff');
  const canAdmin = user && (user.role === 'owner' || user.role === 'admin');

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-gradient-to-l from-slate-800 to-slate-900 text-white p-5 flex flex-wrap items-center justify-between gap-3 shadow-md">
        <div>
          <h2 className="text-xl font-black flex items-center gap-2">
            <Shield className="w-6 h-6 text-amber-400" />
            قسم الأمن والسكيورتي والبوابات ({guards.length} أفراد)
          </h2>
          <p className="text-xs text-slate-300 mt-1">
            متابعة أفراد الأمن على البوابات ونوبات العمل وسجل الدخول والخروج والبلاغات الأمنية اليومية.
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
        {/* Guards Roster + Add Guard */}
        <div className="space-y-4">
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-2.5">
            <h3 className="font-black text-sm">أفراد الأمن ونوبات البوابات</h3>
            {guards.map((g) => (
              <div key={g.id} className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3 text-xs flex justify-between items-start gap-2">
                <div>
                  <div className="font-extrabold">{g.fullName}</div>
                  <div className="text-amber-700 dark:text-amber-400 font-bold">{g.jobTitle} • {g.departmentOrGate}</div>
                  <div className="text-slate-500">
                    <span dir="ltr">{g.phone}</span> • {g.shiftHours}
                  </div>
                </div>
                {canAdmin && (
                  <button
                    type="button"
                    onClick={async () => {
                      await api.deleteStaffMember(g.id);
                      await onRefresh();
                    }}
                    className="text-rose-500 p-1"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>

          {canAdmin && (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setErr('');
                try {
                  await api.saveStaffMember({
                    fullName: gName,
                    nationalId: gNid,
                    jobTitle: gRole,
                    division: 'security',
                    departmentOrGate: gGate,
                    branchId: data.branches[0]?.id || 'br-maadi',
                    phone: gPhone,
                    shiftHours: gShift,
                    isActive: true,
                  });
                  setGName('');
                  setGNid('');
                  setGPhone('');
                  await onRefresh();
                  setMsg('تم حفظ بيانات فرد الأمن / مسؤول البوابة.');
                } catch (error) {
                  setErr(error instanceof Error ? error.message : 'تعذر الحفظ.');
                }
              }}
              className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-2.5 text-xs"
            >
              <h4 className="font-black text-sm">إضافة فرد أمن / مسؤول بوابة</h4>
              <input
                required
                placeholder="الاسم الكامل *"
                value={gName}
                onChange={(e) => setGName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
              />
              <input
                required
                dir="ltr"
                maxLength={14}
                placeholder="رقم البطاقة الشخصية (14 رقماً) *"
                value={gNid}
                onChange={(e) => setGNid(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
              />
              <select
                value={gRole}
                onChange={(e) => setGRole(e.target.value as StaffJobTitle)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-bold"
              >
                <option value="فرد أمن">فرد أمن</option>
                <option value="مسؤول بوابة">مسؤول بوابة</option>
              </select>
              <select
                value={gGate}
                onChange={(e) => setGGate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
              >
                {GATES.map((gt) => <option key={gt} value={gt}>{gt}</option>)}
              </select>
              <input
                required
                dir="ltr"
                placeholder="الهاتف المصري 010XXXXXXXX"
                value={gPhone}
                onChange={(e) => setGPhone(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
              />
              <input
                required
                placeholder="النوبة / الوردية"
                value={gShift}
                onChange={(e) => setGShift(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
              />
              <button type="submit" className="w-full py-2 rounded-xl bg-slate-900 dark:bg-teal-600 text-white font-bold flex items-center justify-center gap-1">
                <Save className="w-4 h-4" /> حفظ فرد الأمن
              </button>
            </form>
          )}
        </div>

        {/* Gate Entry / Exit Daily Log */}
        <div className="lg:col-span-2 space-y-4">
          {canLog && (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await api.addSecurityLog({
                  gateName,
                  guardName: guardName || guards[0]?.fullName || user.fullName,
                  visitorOrPlate,
                  logType,
                  notes,
                });
                setVisitorOrPlate('');
                setNotes('');
                await onRefresh();
                setMsg('تم تسجيل الحركة الأمنية بالبوابة بنجاح.');
              }}
              className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 grid grid-cols-1 sm:grid-cols-4 gap-2.5 text-xs"
            >
              <select
                value={gateName}
                onChange={(e) => setGateName(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-bold"
              >
                {GATES.map((gt) => <option key={gt} value={gt}>{gt}</option>)}
              </select>
              <select
                value={logType}
                onChange={(e) => setLogType(e.target.value as 'دخول' | 'خروج' | 'بلاغ أمني')}
                className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-bold"
              >
                <option value="دخول">دخول</option>
                <option value="خروج">خروج</option>
                <option value="بلاغ أمني">بلاغ أمني</option>
              </select>
              <input
                required
                placeholder="اسم الزائر / رقم السيارة *"
                value={visitorOrPlate}
                onChange={(e) => setVisitorOrPlate(e.target.value)}
                className="sm:col-span-2 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
              />
              <input
                placeholder="اسم فرد الأمن المناوب"
                value={guardName}
                onChange={(e) => setGuardName(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
              />
              <input
                placeholder="ملاحظات أمنية"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="sm:col-span-2 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
              />
              <button type="submit" className="px-3 py-2 rounded-xl bg-teal-600 text-white font-bold inline-flex items-center justify-center gap-1">
                <Plus className="w-4 h-4" /> تسجيل حركة
              </button>
            </form>
          )}

          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-2.5">
            <h3 className="font-black text-sm">سجل البوابات اليومي ({data.securityLogs.length})</h3>
            {data.securityLogs.map((lg) => (
              <div
                key={lg.id}
                className="rounded-xl border border-slate-200 dark:border-slate-700 p-3 flex flex-wrap items-center justify-between gap-2 text-xs"
              >
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                        lg.logType === 'دخول'
                          ? 'bg-emerald-100 text-emerald-800'
                          : lg.logType === 'خروج'
                            ? 'bg-sky-100 text-sky-800'
                            : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {lg.logType}
                    </span>
                    <strong className="text-sm">{lg.visitorOrPlate}</strong>
                  </div>
                  <div className="text-slate-500">
                    {lg.gateName} • المناوب: {lg.guardName} {lg.notes ? `• ${lg.notes}` : ''}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-slate-400">
                    {new Date(lg.createdAt).toLocaleString('ar-EG')}
                  </span>
                  {canAdmin && (
                    <button
                      type="button"
                      onClick={async () => {
                        await api.deleteSecurityLog(lg.id);
                        await onRefresh();
                      }}
                      className="text-rose-500 p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
