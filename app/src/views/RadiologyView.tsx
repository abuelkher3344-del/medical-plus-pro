import React, { useState } from 'react';
import { AlertTriangle, CalendarPlus, CheckCircle2, Scan } from 'lucide-react';
import { SlotPicker } from '../components/SlotPicker';
import { getCairoFutureDateStr } from '../services/seedData';
import type { BootstrapData, CartItem, RadiologyExam } from '../types';

interface RadiologyViewProps {
  data: BootstrapData;
  onAddToCart: (item: Omit<CartItem, 'cartId'>) => void;
  slotRefreshTrigger: number;
}

const TIERS = [
  'الكل',
  'أشعة عادية X-Ray',
  'سونار ودوبلر وإيكو',
  'أشعة مقطعية CT',
  'رنين مغناطيسي MRI',
  'أشعة دقيقة ومستعصية وتداخلية',
];

export const RadiologyView: React.FC<RadiologyViewProps> = ({
  data,
  onAddToCart,
  slotRefreshTrigger,
}) => {
  const [tier, setTier] = useState<string>('الكل');
  const [activeExam, setActiveExam] = useState<RadiologyExam | null>(null);
  const [date, setDate] = useState<string>(getCairoFutureDateStr(1));
  const [time, setTime] = useState<string>('');
  const [notice, setNotice] = useState<string>('');

  const filtered = data.radiologyExams.filter((r) => (tier === 'الكل' ? true : r.tier === tier));

  const handleAdd = (exam: RadiologyExam) => {
    if (!time) return;
    onAddToCart({
      category: 'radiology',
      serviceId: exam.id,
      serviceName: exam.nameAr,
      resourceKey: `radiology_device:${exam.deviceId}`,
      resourceLabel: exam.deviceNameAr,
      branchId: data.branches[0]?.id || 'br-maadi',
      appointmentDate: date,
      startTime: time,
      durationMinutes: exam.durationMinutes,
      priceEgp: exam.priceEgp,
      visitType: 'procedure',
      notes: exam.preparationAr,
    });
    setNotice(`تمت إضافة (${exam.nameAr}) على جهاز (${exam.deviceNameAr}) بتاريخ ${date} الساعة ${time}`);
    setTimeout(() => setNotice(''), 4000);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4">
        <div>
          <h2 className="text-xl font-black flex items-center gap-2">
            <Scan className="w-5 h-5 text-indigo-600" />
            قسم الأشعة العادية والدقيقة والمستعصية والتداخلية
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            نظام منع تداخل مخصص لكل جهاز أشعة (DR / سونار / CT 128 / MRI 1.5T / PET-CT / أشعة تداخلية) مع عرض التحضيرات.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {TIERS.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTier(t)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition ${
                tier === t
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              {t}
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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {filtered.map((exam) => {
          const isOpen = activeExam?.id === exam.id;
          return (
            <div
              key={exam.id}
              className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3 shadow-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <span className="inline-block px-2 py-0.5 rounded-lg bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 text-[11px] font-bold mb-1">
                    {exam.code} • {exam.tier}
                  </span>
                  <h3 className="font-extrabold text-sm">{exam.nameAr}</h3>
                  <div className="text-xs text-slate-500 mt-1">
                    الجهاز: <strong className="text-slate-700 dark:text-slate-300">{exam.deviceNameAr}</strong> • المدة {exam.durationMinutes} دقيقة
                  </div>
                </div>
                {exam.requiresContrast && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 text-[11px] font-extrabold">
                    <AlertTriangle className="w-3.5 h-3.5" /> بالصبغة
                  </span>
                )}
              </div>

              <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-2.5 text-xs text-slate-600 dark:text-slate-300">
                <strong>التحضيرات المطلوبة: </strong>
                {exam.preparationAr}
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
                <span className="text-base font-black text-indigo-700 dark:text-indigo-300">
                  {exam.priceEgp.toLocaleString('en-US')} EGP
                </span>
                <button
                  type="button"
                  onClick={() => setActiveExam(isOpen ? null : exam)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold"
                >
                  <CalendarPlus className="w-4 h-4" />
                  <span>{isOpen ? 'إغلاق الجدول' : 'اختيار موعد الجهاز'}</span>
                </button>
              </div>

              {isOpen && (
                <div className="space-y-3 pt-2 border-t border-dashed border-slate-200 dark:border-slate-700">
                  <SlotPicker
                    resourceKey={`radiology_device:${exam.deviceId}`}
                    durationMinutes={exam.durationMinutes}
                    openTime="09:00"
                    closeTime="22:00"
                    selectedDate={date}
                    selectedTime={time}
                    onChangeDate={setDate}
                    onChangeTime={setTime}
                    refreshTrigger={slotRefreshTrigger}
                  />
                  <button
                    type="button"
                    disabled={!time}
                    onClick={() => handleAdd(exam)}
                    className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white font-extrabold text-sm"
                  >
                    {time
                      ? `إضافة للسلة (${date} الساعة ${time}) — ${exam.priceEgp} EGP`
                      : 'اختر موعداً متاحاً للجهاز'}
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
