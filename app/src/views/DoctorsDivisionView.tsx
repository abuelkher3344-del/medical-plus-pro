import React, { useState } from 'react';
import { Award, CalendarClock, Clock, Stethoscope } from 'lucide-react';
import { SlotPicker } from '../components/SlotPicker';
import { DOCTOR_RANKS, formatArabicTime12h, getArabicDayName, getCairoFutureDateStr } from '../services/seedData';
import type { BootstrapData, CartItem, Doctor, NavTab } from '../types';

interface DoctorsDivisionViewProps {
  data: BootstrapData;
  onAddToCart: (item: Omit<CartItem, 'cartId'>) => void;
  onSelectTab: (tab: NavTab) => void;
  slotRefreshTrigger: number;
}

export const DoctorsDivisionView: React.FC<DoctorsDivisionViewProps> = ({
  data,
  onAddToCart,
  onSelectTab,
  slotRefreshTrigger,
}) => {
  const [rankFilter, setRankFilter] = useState('all');
  const [specFilter, setSpecFilter] = useState('all');
  const [selectedDoc, setSelectedDoc] = useState<Doctor | null>(data.doctors[0] || null);
  const [date, setDate] = useState(getCairoFutureDateStr(1));
  const [time, setTime] = useState('');
  const [visitType, setVisitType] = useState<'consultation' | 'followup'>('consultation');
  const [notice, setNotice] = useState('');

  const filteredDoctors = data.doctors.filter((d) => {
    if (rankFilter !== 'all' && d.rankAr !== rankFilter) return false;
    if (specFilter !== 'all' && d.specialtyId !== specFilter) return false;
    return true;
  });

  const activeDoc =
    filteredDoctors.find((d) => d.id === selectedDoc?.id) || filteredDoctors[0] || null;

  const activeSpec = data.specialties.find((s) => s.id === activeDoc?.specialtyId);
  const activeBranch = data.branches.find((b) => b.id === activeDoc?.branchId);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-black flex items-center gap-2">
            <Stethoscope className="w-5 h-5 text-teal-600" />
            قسم الأطباء والاستشاريين (مساحة ومواعيد كل طبيب)
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            استعراض الدرجة الوظيفية والعلمية لكل طبيب، جدوله اليومي، وسعر الكشف والاستشارة مع الحجز المباشر.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <select
            value={rankFilter}
            onChange={(e) => setRankFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold"
          >
            <option value="all">كل الدرجات الوظيفية للأطباء</option>
            {DOCTOR_RANKS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>

          <select
            value={specFilter}
            onChange={(e) => setSpecFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold"
          >
            <option value="all">كل التخصصات ({data.specialties.length})</option>
            {data.specialties.map((s) => (
              <option key={s.id} value={s.id}>
                {s.nameAr}
              </option>
            ))}
          </select>
        </div>
      </div>

      {notice && (
        <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 px-4 py-3 text-xs font-bold text-emerald-800 dark:text-emerald-200">
          {notice}
        </div>
      )}

      {filteredDoctors.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center text-xs text-slate-500">
          لا يوجد أطباء مطابقون للبحث حالياً.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Doctors Roster Column */}
          <div className="space-y-2.5 max-h-[680px] overflow-y-auto pl-1">
            {filteredDoctors.map((doc) => {
              const isSel = activeDoc?.id === doc.id;
              const sp = data.specialties.find((s) => s.id === doc.specialtyId);
              return (
                <button
                  key={doc.id}
                  type="button"
                  onClick={() => setSelectedDoc(doc)}
                  className={`w-full text-right rounded-2xl border p-4 transition ${
                    isSel
                      ? 'bg-teal-600 text-white border-teal-600 shadow-md'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-teal-400'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="font-black text-sm">{doc.nameAr}</div>
                    <span
                      className={`px-2 py-0.5 rounded-lg text-[10px] font-extrabold shrink-0 ${
                        isSel
                          ? 'bg-white/20 text-white'
                          : 'bg-teal-50 dark:bg-teal-950 text-teal-700 dark:text-teal-300'
                      }`}
                    >
                      {doc.rankAr || 'استشاري'}
                    </span>
                  </div>
                  <div className={`text-xs mt-1 ${isSel ? 'text-teal-100' : 'text-slate-500'}`}>
                    {sp?.nameAr} • {doc.consultationPrice} EGP
                  </div>
                </button>
              );
            })}
          </div>

          {/* Dedicated Doctor Workspace */}
          {activeDoc && (
            <div className="lg:col-span-2 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-5 shadow-sm h-fit">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 text-xs font-extrabold">
                      <Award className="w-3.5 h-3.5" />
                      {activeDoc.rankAr || 'استشاري'}
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-teal-50 dark:bg-teal-950 text-teal-700 dark:text-teal-300 text-xs font-bold">
                      {activeSpec?.nameAr}
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-xs font-bold">
                      {activeBranch?.nameAr}
                    </span>
                  </div>
                  <h3 className="text-2xl font-black">{activeDoc.nameAr}</h3>
                  <p className="text-sm text-teal-700 dark:text-teal-400 font-bold">{activeDoc.titleAr}</p>
                  <p className="text-xs text-slate-500">{activeDoc.bioAr}</p>
                </div>

                <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/70 p-3.5 text-xs space-y-1.5 min-w-[200px]">
                  <div className="flex justify-between">
                    <span className="text-slate-500">سعر الكشف:</span>
                    <strong className="text-teal-700 dark:text-teal-300">{activeDoc.consultationPrice} EGP</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">الاستشارة/الإعادة:</span>
                    <strong>{activeDoc.followupPrice} EGP</strong>
                  </div>
                  <div className="flex items-center gap-1 text-slate-500 pt-1 border-t border-slate-200 dark:border-slate-700">
                    <Clock className="w-3.5 h-3.5" />
                    <span>
                      {activeDoc.workDays} ({activeDoc.workStart} - {activeDoc.workEnd})
                    </span>
                  </div>
                </div>
              </div>

              {/* Visit Type & Slot Picker */}
              <div className="space-y-3">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <h4 className="font-black text-sm flex items-center gap-1.5">
                    <CalendarClock className="w-4 h-4 text-teal-600" />
                    جدول مواعيد الطبيب ({getArabicDayName(date)} {date})
                  </h4>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setVisitType('consultation')}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
                        visitType === 'consultation'
                          ? 'bg-teal-600 text-white border-teal-600'
                          : 'border-slate-300 dark:border-slate-700'
                      }`}
                    >
                      كشف ({activeDoc.consultationPrice} EGP)
                    </button>
                    <button
                      type="button"
                      onClick={() => setVisitType('followup')}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
                        visitType === 'followup'
                          ? 'bg-teal-600 text-white border-teal-600'
                          : 'border-slate-300 dark:border-slate-700'
                      }`}
                    >
                      إعادة ({activeDoc.followupPrice} EGP)
                    </button>
                  </div>
                </div>

                <SlotPicker
                  resourceKey={`doctor:${activeDoc.id}`}
                  durationMinutes={activeDoc.slotDurationMinutes}
                  openTime={activeDoc.workStart}
                  closeTime={activeDoc.workEnd}
                  selectedDate={date}
                  selectedTime={time}
                  onChangeDate={setDate}
                  onChangeTime={setTime}
                  refreshTrigger={slotRefreshTrigger}
                />

                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    disabled={!time}
                    onClick={() => {
                      if (!time) return;
                      const price =
                        visitType === 'consultation'
                          ? activeDoc.consultationPrice
                          : activeDoc.followupPrice;
                      onAddToCart({
                        category: activeDoc.sector === 'vet' ? 'vet' : 'clinic',
                        serviceId: activeDoc.id,
                        serviceName: `${visitType === 'consultation' ? 'كشف' : 'استشارة'}: ${activeDoc.nameAr}`,
                        resourceKey: `doctor:${activeDoc.id}`,
                        resourceLabel: activeDoc.nameAr,
                        branchId: activeDoc.branchId,
                        appointmentDate: date,
                        startTime: time,
                        durationMinutes: activeDoc.slotDurationMinutes,
                        priceEgp: price,
                        visitType,
                      });
                      setNotice(
                        `تمت إضافة موعد (${activeDoc.nameAr}) يوم ${getArabicDayName(date)} ${date} الساعة ${formatArabicTime12h(time)} للسلة.`
                      );
                    }}
                    className="flex-1 py-3 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:bg-slate-300 text-white font-extrabold text-sm"
                  >
                    {time
                      ? `إضافة الموعد للسلة (${formatArabicTime12h(time)})`
                      : 'اختر ساعة متاحة للحجز'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectTab('cart')}
                    className="px-4 py-3 rounded-xl border border-teal-600 text-teal-700 dark:text-teal-300 font-bold text-xs"
                  >
                    الذهاب للسلة والفاتورة
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
