import React, { useState } from 'react';
import { CalendarPlus, CheckCircle2, PawPrint } from 'lucide-react';
import { SlotPicker } from '../components/SlotPicker';
import { getCairoFutureDateStr } from '../services/seedData';
import type { BootstrapData, CartItem, VetService } from '../types';

interface VeterinaryViewProps {
  data: BootstrapData;
  onAddToCart: (item: Omit<CartItem, 'cartId'>) => void;
  slotRefreshTrigger: number;
}

export const VeterinaryView: React.FC<VeterinaryViewProps> = ({
  data,
  onAddToCart,
  slotRefreshTrigger,
}) => {
  const [petNotes, setPetNotes] = useState('');
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const [date, setDate] = useState<string>(getCairoFutureDateStr(1));
  const [time, setTime] = useState<string>('');
  const [notice, setNotice] = useState<string>('');

  const vetDoctors = data.doctors.filter((d) => d.sector === 'vet' && d.isActive);

  const addVetSvc = (svc: VetService) => {
    if (!time) return;
    onAddToCart({
      category: 'vet',
      serviceId: svc.id,
      serviceName: `بيطري: ${svc.nameAr}`,
      resourceKey: `vet_room:${svc.roomId}`,
      resourceLabel: svc.roomNameAr,
      branchId: data.branches[0]?.id || 'br-maadi',
      appointmentDate: date,
      startTime: time,
      durationMinutes: svc.durationMinutes,
      priceEgp: svc.priceEgp,
      visitType: 'procedure',
      notes: petNotes || svc.notesAr,
    });
    setNotice(`تمت إضافة (${svc.nameAr}) إلى السلة بتاريخ ${date} الساعة ${time}`);
    setTimeout(() => setNotice(''), 4000);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-gradient-to-l from-amber-600 to-orange-700 text-white p-6 shadow-md space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-black flex items-center gap-2">
              <PawPrint className="w-6 h-6" />
              العيادة والمستشفى البيطري المتكامل
            </h2>
            <p className="text-xs text-amber-100 mt-1">
              كشف بيطري، تطعيمات معتمدة، سونار وأشعة بيطرية، تحاليل، جراحة وتعقيم، وفندقة طبية.
            </p>
          </div>
          <input
            type="text"
            value={petNotes}
            onChange={(e) => setPetNotes(e.target.value)}
            placeholder="نوع واسم الحيوان الأليف (مثلاً: قط شيرازي — لوز)"
            className="px-3.5 py-2 rounded-xl bg-white/95 text-slate-900 placeholder:text-slate-400 text-xs font-bold min-w-[260px]"
          />
        </div>
      </div>

      {notice && (
        <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 px-4 py-3 text-sm font-bold flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {vetDoctors.length > 0 && (
        <div className="space-y-3">
          <h3 className="font-black text-base">الأطباء البيطريون</h3>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {vetDoctors.map((doc) => {
              const key = `doc:${doc.id}`;
              const isOpen = activeKey === key;
              return (
                <div
                  key={doc.id}
                  className="rounded-2xl bg-white dark:bg-slate-900 border border-amber-200 dark:border-amber-900/50 p-4 space-y-3"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-extrabold text-sm">{doc.nameAr}</h4>
                      <p className="text-xs text-amber-700 dark:text-amber-400">{doc.titleAr}</p>
                      <p className="text-xs text-slate-500 mt-1">{doc.bioAr}</p>
                    </div>
                    <span className="font-black text-sm text-amber-700 dark:text-amber-300">
                      {doc.consultationPrice} EGP
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveKey(isOpen ? null : key)}
                    className="px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold inline-flex items-center gap-1.5"
                  >
                    <CalendarPlus className="w-4 h-4" />
                    <span>{isOpen ? 'إغلاق المواعيد' : 'حجز مع الطبيب البيطري'}</span>
                  </button>
                  {isOpen && (
                    <div className="space-y-3 pt-2">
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
                        onClick={() => {
                          if (!time) return;
                          onAddToCart({
                            category: 'vet',
                            serviceId: doc.id,
                            serviceName: `كشف بيطري: ${doc.nameAr}`,
                            resourceKey: `doctor:${doc.id}`,
                            resourceLabel: doc.nameAr,
                            branchId: doc.branchId,
                            appointmentDate: date,
                            startTime: time,
                            durationMinutes: doc.slotDurationMinutes,
                            priceEgp: doc.consultationPrice,
                            visitType: 'consultation',
                            notes: petNotes,
                          });
                          setNotice(`تمت إضافة كشف (${doc.nameAr}) للسلة`);
                        }}
                        className="w-full py-2.5 rounded-xl bg-emerald-600 text-white font-bold text-xs"
                      >
                        تأكيد الإضافة للسلة ({doc.consultationPrice} EGP)
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="space-y-3">
        <h3 className="font-black text-base">الخدمات والباقات البيطرية</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {data.vetServices.map((svc) => {
            const key = `svc:${svc.id}`;
            const isOpen = activeKey === key;
            return (
              <div
                key={svc.id}
                className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-3 flex flex-col justify-between"
              >
                <div>
                  <span className="px-2 py-0.5 rounded-lg bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-300 text-[11px] font-bold">
                    {svc.category} • {svc.roomNameAr}
                  </span>
                  <h4 className="font-extrabold text-sm mt-1.5">{svc.nameAr}</h4>
                  <p className="text-xs text-slate-500 mt-1">{svc.notesAr}</p>
                </div>

                <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <div className="flex items-center justify-between">
                    <span className="font-black text-amber-700 dark:text-amber-300">
                      {svc.priceEgp} EGP
                    </span>
                    <button
                      type="button"
                      onClick={() => setActiveKey(isOpen ? null : key)}
                      className="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold"
                    >
                      {isOpen ? 'إغلاق' : 'اختيار الموعد'}
                    </button>
                  </div>

                  {isOpen && (
                    <div className="space-y-2 pt-2">
                      <SlotPicker
                        resourceKey={`vet_room:${svc.roomId}`}
                        durationMinutes={svc.durationMinutes}
                        openTime="10:00"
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
                        onClick={() => addVetSvc(svc)}
                        className="w-full py-2 rounded-xl bg-emerald-600 text-white font-bold text-xs"
                      >
                        أضف للسلة ({svc.priceEgp} EGP)
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
