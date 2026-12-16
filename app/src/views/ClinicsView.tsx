import React, { useState } from 'react';
import { CalendarPlus, CheckCircle2, Stethoscope } from 'lucide-react';
import { SlotPicker } from '../components/SlotPicker';
import { getCairoFutureDateStr } from '../services/seedData';
import type { BootstrapData, CartItem, Doctor } from '../types';

interface ClinicsViewProps {
  data: BootstrapData;
  selectedSpecialtyId: string;
  onChangeSpecialty: (id: string) => void;
  onAddToCart: (item: Omit<CartItem, 'cartId'>) => void;
  slotRefreshTrigger: number;
}

export const ClinicsView: React.FC<ClinicsViewProps> = ({
  data,
  selectedSpecialtyId,
  onChangeSpecialty,
  onAddToCart,
  slotRefreshTrigger,
}) => {
  const [branchId, setBranchId] = useState<string>('all');
  const [activeDoc, setActiveDoc] = useState<Doctor | null>(null);
  const [visitType, setVisitType] = useState<'consultation' | 'followup'>('consultation');
  const [date, setDate] = useState<string>(getCairoFutureDateStr(1));
  const [time, setTime] = useState<string>('');
  const [addedNotice, setAddedNotice] = useState<string>('');

  const doctors = data.doctors.filter((d) => {
    if (d.sector !== 'human') return false;
    if (selectedSpecialtyId !== 'all' && d.specialtyId !== selectedSpecialtyId) return false;
    if (branchId !== 'all' && d.branchId !== branchId) return false;
    return d.isActive;
  });

  const handleAdd = (doc: Doctor) => {
    if (!time) return;
    const price = visitType === 'consultation' ? doc.consultationPrice : doc.followupPrice;
    const typeLabel = visitType === 'consultation' ? 'كشف' : 'استشارة / إعادة';
    onAddToCart({
      category: 'clinic',
      serviceId: doc.id,
      serviceName: `${typeLabel}: ${doc.nameAr}`,
      resourceKey: `doctor:${doc.id}`,
      resourceLabel: doc.nameAr,
      branchId: doc.branchId,
      appointmentDate: date,
      startTime: time,
      durationMinutes: doc.slotDurationMinutes,
      priceEgp: price,
      visitType,
    });
    setAddedNotice(`تمت إضافة ${typeLabel} (${doc.nameAr}) للسلة بتاريخ ${date} الساعة ${time}`);
    setTimeout(() => setAddedNotice(''), 4000);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black flex items-center gap-2">
            <Stethoscope className="w-5 h-5 text-teal-600" />
            الكشوفات والعيادات التخصصية
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            اختر التخصص والطبيب ونوع الزيارة (كشف / استشارة) والموعد المتاح بدون تداخل.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <select
            value={selectedSpecialtyId}
            onChange={(e) => onChangeSpecialty(e.target.value)}
            className="px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-bold"
          >
            <option value="all">كل التخصصات البشرية</option>
            {data.specialties
              .filter((s) => s.sector === 'human')
              .map((s) => (
                <option key={s.id} value={s.id}>
                  {s.nameAr}
                </option>
              ))}
          </select>

          {data.featureFlags.multi_branch && data.branches.length > 1 && (
            <select
              value={branchId}
              onChange={(e) => setBranchId(e.target.value)}
              className="px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-bold"
            >
              <option value="all">كل الفروع</option>
              {data.branches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.nameAr}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {addedNotice && (
        <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 px-4 py-3 text-sm font-bold flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>{addedNotice}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {doctors.map((doc) => {
          const spec = data.specialties.find((s) => s.id === doc.specialtyId);
          const branch = data.branches.find((b) => b.id === doc.branchId);
          const isOpen = activeDoc?.id === doc.id;

          return (
            <div
              key={doc.id}
              className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4 shadow-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-black text-base">{doc.nameAr}</h3>
                    <span className="px-2 py-0.5 rounded-lg bg-teal-50 dark:bg-teal-950 text-teal-700 dark:text-teal-300 text-xs font-bold">
                      {spec?.nameAr}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 font-semibold mt-0.5">
                    {doc.titleAr}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">{doc.bioAr}</p>
                </div>
                <div className="text-left text-xs space-y-1">
                  <div className="font-bold text-slate-500">{branch?.nameAr}</div>
                  <div className="text-slate-400">
                    {doc.workDays} ({doc.workStart} - {doc.workEnd})
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-3 text-xs">
                  <span className="px-3 py-1.5 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-200 font-extrabold">
                    سعر الكشف: {doc.consultationPrice} EGP
                  </span>
                  <span className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold">
                    الاستشارة/الإعادة: {doc.followupPrice} EGP
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveDoc(isOpen ? null : doc)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold"
                >
                  <CalendarPlus className="w-4 h-4" />
                  <span>{isOpen ? 'إغلاق المواعيد' : 'اختيار موعد وحجز'}</span>
                </button>
              </div>

              {isOpen && (
                <div className="space-y-3 pt-2 border-t border-dashed border-slate-200 dark:border-slate-700">
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setVisitType('consultation')}
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold border ${
                        visitType === 'consultation'
                          ? 'bg-teal-600 text-white border-teal-600'
                          : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700'
                      }`}
                    >
                      كشف جديد ({doc.consultationPrice} EGP)
                    </button>
                    <button
                      type="button"
                      onClick={() => setVisitType('followup')}
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold border ${
                        visitType === 'followup'
                          ? 'bg-teal-600 text-white border-teal-600'
                          : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700'
                      }`}
                    >
                      استشارة / إعادة ({doc.followupPrice} EGP)
                    </button>
                  </div>

                  <SlotPicker
                    resourceKey={`doctor:${doc.id}`}
                    durationMinutes={doc.slotDurationMinutes}
                    openTime={doc.workStart}
                    closeTime={doc.workEnd}
                    selectedDate={date}
                    selectedTime={time}
                    onChangeDate={setDate}
                    onChangeTime={setTime}
                    refreshTrigger={slotRefreshTrigger}
                  />

                  <button
                    type="button"
                    disabled={!time}
                    onClick={() => handleAdd(doc)}
                    className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 dark:disabled:bg-slate-700 text-white font-extrabold text-sm"
                  >
                    {time
                      ? `إضافة للسلة (${date} الساعة ${time}) — ${visitType === 'consultation' ? doc.consultationPrice : doc.followupPrice} EGP`
                      : 'يرجى اختيار توقيت متاح أولاً'}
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
