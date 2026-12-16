import React, { useState } from 'react';
import { CheckCircle2, FlaskConical, PackageCheck, PlusCircle } from 'lucide-react';
import { SlotPicker } from '../components/SlotPicker';
import { getCairoFutureDateStr } from '../services/seedData';
import type { BootstrapData, CartItem, LabTest } from '../types';

interface LabViewProps {
  data: BootstrapData;
  onAddToCart: (item: Omit<CartItem, 'cartId'>) => void;
  slotRefreshTrigger: number;
}

const LAB_CATEGORIES = [
  'الكل',
  'تحاليل دم ووظائف',
  'سكر وغدد',
  'هرمونات وفيتامينات',
  'مزارع وفيروسات',
  'باقات التحاليل',
];

export const LabView: React.FC<LabViewProps> = ({ data, onAddToCart, slotRefreshTrigger }) => {
  const [cat, setCat] = useState<string>('الكل');
  const [branchId, setBranchId] = useState<string>(data.branches[0]?.id || 'br-maadi');
  const [date, setDate] = useState<string>(getCairoFutureDateStr(1));
  const [time, setTime] = useState<string>('');
  const [notice, setNotice] = useState<string>('');

  const filtered = data.labTests.filter((t) => (cat === 'الكل' ? true : t.category === cat));

  const addTest = (test: LabTest) => {
    if (!time) {
      setNotice('يرجى اختيار موعد سحب العينة المتاح أعلى الصفحة أولاً.');
      return;
    }
    const branch = data.branches.find((b) => b.id === branchId) || data.branches[0];
    onAddToCart({
      category: 'lab',
      serviceId: test.id,
      serviceName: test.nameAr,
      resourceKey: `lab_station:${branchId}`,
      resourceLabel: `محطة سحب العينات — ${branch?.nameAr || 'الرئيسي'}`,
      branchId,
      appointmentDate: date,
      startTime: time,
      durationMinutes: test.durationMinutes,
      priceEgp: test.priceEgp,
      visitType: 'procedure',
      notes: test.preparationAr,
    });
    setNotice(`تمت إضافة (${test.nameAr}) للسلة بسعر ${test.priceEgp} EGP`);
    setTimeout(() => setNotice(''), 3500);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-black flex items-center gap-2">
              <FlaskConical className="w-5 h-5 text-sky-600" />
              معمل التحاليل الطبية والباقات الشاملة
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              حدد موعد سحب العينة ثم أضف التحاليل أو الباقات المطلوبة إلى السلة الموحدة.
            </p>
          </div>
          {data.featureFlags.multi_branch && data.branches.length > 1 && (
            <select
              value={branchId}
              onChange={(e) => setBranchId(e.target.value)}
              className="px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold"
            >
              {data.branches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.nameAr}
                </option>
              ))}
            </select>
          )}
        </div>

        <SlotPicker
          resourceKey={`lab_station:${branchId}`}
          durationMinutes={15}
          openTime="08:00"
          closeTime="22:00"
          selectedDate={date}
          selectedTime={time}
          onChangeDate={setDate}
          onChangeTime={setTime}
          refreshTrigger={slotRefreshTrigger}
        />

        <div className="flex flex-wrap gap-2">
          {LAB_CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCat(c)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition ${
                cat === c
                  ? 'bg-sky-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {notice && (
        <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 px-4 py-3 text-sm font-bold flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((test) => (
          <div
            key={test.id}
            className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 flex flex-col justify-between gap-3 shadow-sm"
          >
            <div className="space-y-2">
              <div className="flex items-start justify-between gap-2">
                <span className="px-2 py-0.5 rounded-lg bg-sky-50 dark:bg-sky-950 text-sky-700 dark:text-sky-300 text-[11px] font-bold">
                  {test.code} • {test.category}
                </span>
                {test.isPackage && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 text-[10px] font-extrabold">
                    <PackageCheck className="w-3 h-3" /> باقة مخفضة
                  </span>
                )}
              </div>
              <h3 className="font-extrabold text-sm">{test.nameAr}</h3>
              <div className="text-xs text-slate-500 space-y-0.5">
                <div>نوع العينة: <strong>{test.sampleType}</strong> • النتيجة خلال {test.turnaroundHours} ساعة</div>
                <div>التحضيرات: <span className="text-slate-700 dark:text-slate-300">{test.preparationAr}</span></div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
              <span className="text-base font-black text-sky-700 dark:text-sky-300">
                {test.priceEgp.toLocaleString('en-US')} EGP
              </span>
              <button
                type="button"
                onClick={() => addTest(test)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold"
              >
                <PlusCircle className="w-4 h-4" />
                أضف للسلة
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
