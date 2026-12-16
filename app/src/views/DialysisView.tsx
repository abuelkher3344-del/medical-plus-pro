import React, { useState } from 'react';
import { CalendarPlus, CheckCircle2, HeartPulse } from 'lucide-react';
import { SlotPicker } from '../components/SlotPicker';
import { getCairoFutureDateStr } from '../services/seedData';
import type { BootstrapData, CartItem, DialysisService } from '../types';

interface DialysisViewProps {
  data: BootstrapData;
  onAddToCart: (item: Omit<CartItem, 'cartId'>) => void;
  slotRefreshTrigger: number;
}

export const DialysisView: React.FC<DialysisViewProps> = ({
  data,
  onAddToCart,
  slotRefreshTrigger,
}) => {
  const [activeSvc, setActiveSvc] = useState<DialysisService | null>(null);
  const [date, setDate] = useState<string>(getCairoFutureDateStr(1));
  const [time, setTime] = useState<string>('');
  const [notice, setNotice] = useState<string>('');

  const handleAdd = (svc: DialysisService) => {
    if (!time) return;
    onAddToCart({
      category: 'dialysis',
      serviceId: svc.id,
      serviceName: svc.nameAr,
      resourceKey: `dialysis_unit:${svc.unitId}`,
      resourceLabel: svc.unitNameAr,
      branchId: data.branches[0]?.id || 'br-maadi',
      appointmentDate: date,
      startTime: time,
      durationMinutes: svc.durationMinutes,
      priceEgp: svc.priceEgp,
      visitType: 'procedure',
      notes: svc.notesAr,
    });
    setNotice(`تمت إضافة (${svc.nameAr}) على (${svc.unitNameAr}) بتاريخ ${date} الساعة ${time}`);
    setTimeout(() => setNotice(''), 4000);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
        <h2 className="text-xl font-black flex items-center gap-2">
          <HeartPulse className="w-5 h-5 text-rose-600" />
          وحدات الغسيل الكلوي والرعاية المتخصصة
        </h2>
        <p className="text-xs text-slate-500 mt-1">
          جدولة دقيقة لكل سرير ووحدة غسيل كلوي (HD / HDF) أو غرفة إجراءات متخصصة مع منع كامل لتداخل الجلسات.
        </p>
      </div>

      {notice && (
        <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 px-4 py-3 text-sm font-bold flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {data.dialysisServices.map((svc) => {
          const isOpen = activeSvc?.id === svc.id;
          return (
            <div
              key={svc.id}
              className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3 shadow-sm"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="px-2 py-0.5 rounded-lg bg-rose-50 dark:bg-rose-950 text-rose-700 dark:text-rose-300 text-[11px] font-bold">
                    {svc.category} • {svc.unitNameAr}
                  </span>
                  <h3 className="font-extrabold text-sm mt-1.5">{svc.nameAr}</h3>
                  <p className="text-xs text-slate-500 mt-1">{svc.notesAr}</p>
                </div>
                <span className="text-xs font-bold px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-slate-800">
                  {svc.durationMinutes} دقيقة
                </span>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
                <span className="text-base font-black text-rose-700 dark:text-rose-300">
                  {svc.priceEgp.toLocaleString('en-US')} EGP
                </span>
                <button
                  type="button"
                  onClick={() => setActiveSvc(isOpen ? null : svc)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold"
                >
                  <CalendarPlus className="w-4 h-4" />
                  <span>{isOpen ? 'إغلاق المواعيد' : 'حجز الجلسة / الوحدة'}</span>
                </button>
              </div>

              {isOpen && (
                <div className="space-y-3 pt-2 border-t border-dashed border-slate-200 dark:border-slate-700">
                  <SlotPicker
                    resourceKey={`dialysis_unit:${svc.unitId}`}
                    durationMinutes={svc.durationMinutes}
                    openTime="08:00"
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
                    onClick={() => handleAdd(svc)}
                    className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white font-extrabold text-sm"
                  >
                    {time
                      ? `إضافة الجلسة للسلة (${date} الساعة ${time}) — ${svc.priceEgp} EGP`
                      : 'اختر توقيتاً متاحاً للوحدة'}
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
