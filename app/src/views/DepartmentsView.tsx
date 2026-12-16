import React, { useState } from 'react';
import { LayoutGrid, Stethoscope } from 'lucide-react';
import type { BootstrapData, NavTab } from '../types';

interface DepartmentsViewProps {
  data: BootstrapData;
  onSelectSpecialty: (specId: string) => void;
  onSelectTab: (tab: NavTab) => void;
}

export const DepartmentsView: React.FC<DepartmentsViewProps> = ({
  data,
  onSelectSpecialty,
  onSelectTab,
}) => {
  const [selectedId, setSelectedId] = useState<string>('all');
  const filtered =
    selectedId === 'all'
      ? data.specialties
      : data.specialties.filter((s) => s.id === selectedId);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
        <div>
          <h2 className="text-xl font-black flex items-center gap-2">
            <LayoutGrid className="w-5 h-5 text-teal-600" />
            الأقسام والتخصصات الطبية والبيطرية
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            اختر التخصص من القائمة المنسدلة أو البطاقات لاستعراض الأطباء وحجز موعد فوري.
          </p>
        </div>
        <select
          value={selectedId}
          onChange={(e) => setSelectedId(e.target.value)}
          className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-bold min-w-[240px]"
        >
          <option value="all">جميع التخصصات ({data.specialties.length})</option>
          {data.specialties.map((s) => (
            <option key={s.id} value={s.id}>
              {s.nameAr} — {s.nameEn}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filtered.map((sp) => {
          const docs = data.doctors.filter((d) => d.specialtyId === sp.id);
          return (
            <div
              key={sp.id}
              className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between gap-4 shadow-sm"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="w-10 h-10 rounded-xl bg-teal-50 dark:bg-teal-950 text-teal-600 flex items-center justify-center">
                    <Stethoscope className="w-5 h-5" />
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                      sp.sector === 'vet'
                        ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                        : 'bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300'
                    }`}
                  >
                    {sp.sector === 'vet' ? 'بيطري' : 'بشري'}
                  </span>
                </div>
                <h3 className="font-extrabold text-base">{sp.nameAr}</h3>
                <div className="text-[11px] text-slate-400 font-semibold">{sp.nameEn}</div>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-2">{sp.descriptionAr}</p>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
                <span className="font-bold text-slate-600 dark:text-slate-300">
                  {docs.length} طبيب متاح
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onSelectSpecialty(sp.id);
                    onSelectTab(sp.sector === 'vet' ? 'veterinary' : 'clinics');
                  }}
                  className="px-3 py-1.5 rounded-xl bg-teal-600 text-white font-bold hover:bg-teal-700"
                >
                  حجز بالقسم
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
