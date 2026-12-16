import React, { useState } from 'react';
import { BedDouble, CalendarPlus, CheckCircle2, Hospital } from 'lucide-react';
import { SlotPicker } from '../components/SlotPicker';
import { getCairoFutureDateStr } from '../services/seedData';
import type { BootstrapData, CartItem, HospitalService } from '../types';

interface HospitalWingViewProps {
  data: BootstrapData;
  onAddToCart: (item: Omit<CartItem, 'cartId'>) => void;
  slotRefreshTrigger: number;
}

const WING_CATS = [
  'الكل',
  'الأقسام الداخلية',
  'الطوارئ',
  'العمليات',
  'الرعاية المركزة',
  'الوحدات المتخصصة',
];

export const HospitalWingView: React.FC<HospitalWingViewProps> = ({
  data,
  onAddToCart,
  slotRefreshTrigger,
}) => {
  const [cat, setCat] = useState('الكل');
  const [activeSvc, setActiveSvc] = useState<HospitalService | null>(null);
  const [date, setDate] = useState(getCairoFutureDateStr(1));
  const [time, setTime] = useState('');
  const [notice, setNotice] = useState('');

  const filtered = data.hospitalServices.filter((s) =>
    cat === 'الكل' ? true : s.wingCategory === cat
  );

  const handleAdd = (svc: HospitalService) => {
    if (!time) return;
    onAddToCart({
      category: 'hospital',
      serviceId: svc.id,
      serviceName: `المستشفى: ${svc.nameAr}`,
      resourceKey: `hospital_unit:${svc.unitId}`,
      resourceLabel: svc.unitNameAr,
      branchId: data.branches[0]?.id || 'br-maadi',
      appointmentDate: date,
      startTime: time,
      durationMinutes: svc.durationMinutes,
      priceEgp: svc.priceEgp,
      visitType: 'procedure',
      notes: svc.notesAr,
    });
    setNotice(`تمت إضافة (${svc.nameAr}) في (${svc.unitNameAr}) للسلة بنجاح.`);
    setTimeout(() => setNotice(''), 4000);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-gradient-to-l from-cyan-700 to-teal-800 text-white p-5 space-y-3 shadow-md">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-black flex items-center gap-2">
              <Hospital className="w-6 h-6" />
              قسم المستشفى (الأقسام الداخلية، الطوارئ، العمليات، الرعاية)
            </h2>
            <p className="text-xs text-cyan-100 mt-1">
              حجز الغرف الفندقية، الطوارئ، غرف العمليات، الرعاية المركزة (ICU)، وحضانات المبتسرين (NICU) مع منع التداخل.
            </p>
          </div>
          <span className="px-3 py-1 rounded-full bg-white/15 text-xs font-bold flex items-center gap-1.5">
            <BedDouble className="w-4 h-4" />
            {data.hospitalServices.length} وحدة وخدمة متاحة
          </span>
        </div>

        <div className="flex flex-wrap gap-2 pt-1">
          {WING_CATS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCat(c)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                cat === c ? 'bg-white text-teal-900' : 'bg-white/15 text-white hover:bg-white/25'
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

      {filtered.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center text-xs text-slate-500">
          لا توجد خدمات مسجلة في قسم المستشفى حالياً. يمكنك إضافتها من لوحة الإدارة العامة.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filtered.map((svc) => {
            const isOpen = activeSvc?.id === svc.id;
            return (
              <div
                key={svc.id}
                className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3 shadow-sm"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="px-2 py-0.5 rounded-lg bg-cyan-50 dark:bg-cyan-950 text-cyan-800 dark:text-cyan-300 text-[11px] font-bold">
                      {svc.wingCategory} • {svc.unitNameAr}
                    </span>
                    <h3 className="font-extrabold text-sm mt-1.5">{svc.nameAr}</h3>
                    <p className="text-xs text-slate-500 mt-1">{svc.notesAr}</p>
                  </div>
                  <span className="text-xs font-bold px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 shrink-0">
                    {svc.durationMinutes} دقيقة
                  </span>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
                  <span className="text-base font-black text-cyan-700 dark:text-cyan-300">
                    {svc.priceEgp.toLocaleString('en-US')} EGP
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveSvc(isOpen ? null : svc)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-cyan-700 hover:bg-cyan-800 text-white text-xs font-bold"
                  >
                    <CalendarPlus className="w-4 h-4" />
                    <span>{isOpen ? 'إغلاق الجدول' : 'اختيار الموعد والحجز'}</span>
                  </button>
                </div>

                {isOpen && (
                  <div className="space-y-3 pt-2 border-t border-dashed border-slate-200 dark:border-slate-700">
                    <SlotPicker
                      resourceKey={`hospital_unit:${svc.unitId}`}
                      durationMinutes={svc.durationMinutes}
                      openTime="08:00"
                      closeTime="23:00"
                      selectedDate={date}
                      selectedTime={time}
                      onChangeDate={setDate}
                      onChangeTime={setTime}
                      refreshTrigger={slotRefreshTrigger}
                    />
                    <button
                      type="button"
                      disabled={!time}
                      onClick={() => handleAdd(svc)}
                      className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white font-extrabold text-sm"
                    >
                      {time ? `إضافة للسلة (${svc.priceEgp} EGP)` : 'اختر موعداً متاحاً أولاً'}
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
