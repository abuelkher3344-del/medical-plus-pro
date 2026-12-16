import React, { useState } from 'react';
import {
  Activity,
  Building2,
  CalendarCheck,
  Clock,
  FlaskConical,
  HeartPulse,
  MapPin,
  PawPrint,
  Phone,
  Scan,
  ShieldCheck,
  Sparkles,
  Stethoscope,
} from 'lucide-react';
import { FACILITY_TYPE_LABELS } from '../services/seedData';
import type { BootstrapData, NavTab } from '../types';

interface HomeExplorerViewProps {
  data: BootstrapData;
  onSelectTab: (tab: NavTab) => void;
  onSelectSpecialty: (specId: string) => void;
}

export const HomeExplorerView: React.FC<HomeExplorerViewProps> = ({
  data,
  onSelectTab,
  onSelectSpecialty,
}) => {
  const [sectorFilter, setSectorFilter] = useState<'all' | 'human' | 'vet'>('all');
  const flags = data.featureFlags;
  const fac = data.facility;

  const visibleDoctors = data.doctors.filter((d) =>
    sectorFilter === 'all' ? true : d.sector === sectorFilter
  );

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-l from-teal-700 via-teal-800 to-emerald-900 text-white p-6 md:p-8 shadow-xl">
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-sm text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>{FACILITY_TYPE_LABELS[fac.facilityType]} • الجنيه المصري EGP</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black leading-snug">{fac.nameAr}</h1>
            <p className="text-sm sm:text-base text-teal-100 leading-relaxed">{fac.taglineAr}</p>
            <div className="flex flex-wrap gap-3 text-xs text-teal-50 pt-1">
              <span className="inline-flex items-center gap-1.5 bg-white/10 px-3 py-1.5 rounded-xl">
                <MapPin className="w-3.5 h-3.5 text-amber-300" />
                {fac.address}
              </span>
              <span className="inline-flex items-center gap-1.5 bg-white/10 px-3 py-1.5 rounded-xl">
                <Phone className="w-3.5 h-3.5 text-emerald-300" />
                هاتف وواتساب: <strong dir="ltr">{fac.phone}</strong>
              </span>
              <span className="inline-flex items-center gap-1.5 bg-white/10 px-3 py-1.5 rounded-xl">
                <Clock className="w-3.5 h-3.5 text-sky-300" />
                {fac.workingHours}
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5 shrink-0">
            {flags.clinics_consultations && (
              <button
                type="button"
                onClick={() => onSelectTab('clinics')}
                className="px-5 py-3 rounded-2xl bg-white text-teal-800 font-extrabold text-sm shadow-lg hover:bg-teal-50 flex items-center justify-center gap-2"
              >
                <CalendarCheck className="w-4 h-4" />
                احجز كشفك الآن
              </button>
            )}
            <button
              type="button"
              onClick={() => onSelectTab('cart')}
              className="px-5 py-3 rounded-2xl bg-emerald-500/25 border border-white/30 text-white font-bold text-sm hover:bg-emerald-500/40 flex items-center justify-center gap-2"
            >
              <ShieldCheck className="w-4 h-4" />
              سلة الحجز الموحدة
            </button>
          </div>
        </div>
      </section>

      {/* Mode Switcher + KPI Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 bg-white dark:bg-slate-900 p-1.5 rounded-2xl border border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={() => setSectorFilter('all')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition ${
              sectorFilter === 'all' ? 'bg-teal-600 text-white' : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            المنظومة الشاملة
          </button>
          <button
            type="button"
            onClick={() => setSectorFilter('human')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition ${
              sectorFilter === 'human' ? 'bg-teal-600 text-white' : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            القطاع الطبي البشري
          </button>
          {flags.veterinary_clinic && (
            <button
              type="button"
              onClick={() => setSectorFilter('vet')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition ${
                sectorFilter === 'vet' ? 'bg-amber-600 text-white' : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              القطاع البيطري
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-2 text-xs font-bold">
          <span className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center gap-1.5">
            <Building2 className="w-4 h-4 text-teal-600" />
            الفروع المتاحة: {data.branches.length}
          </span>
          <span className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center gap-1.5">
            <Activity className="w-4 h-4 text-emerald-600" />
            التخصصات: {data.specialties.length}
          </span>
        </div>
      </div>

      {/* Quick Module Cards (Strictly filtered by enabled flags) */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        {flags.clinics_consultations && (
          <button
            type="button"
            onClick={() => onSelectTab('clinics')}
            className="text-right p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-teal-500 shadow-sm hover:shadow-md transition group"
          >
            <div className="w-11 h-11 rounded-xl bg-teal-50 dark:bg-teal-950 text-teal-600 flex items-center justify-center mb-3 group-hover:scale-105 transition">
              <Stethoscope className="w-6 h-6" />
            </div>
            <h3 className="font-extrabold text-sm">الكشوفات والعيادات</h3>
            <p className="text-xs text-slate-500 mt-1">{data.doctors.length} طبيب واستشاري متاح</p>
          </button>
        )}

        {flags.medical_lab && (
          <button
            type="button"
            onClick={() => onSelectTab('lab')}
            className="text-right p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-sky-500 shadow-sm hover:shadow-md transition group"
          >
            <div className="w-11 h-11 rounded-xl bg-sky-50 dark:bg-sky-950 text-sky-600 flex items-center justify-center mb-3 group-hover:scale-105 transition">
              <FlaskConical className="w-6 h-6" />
            </div>
            <h3 className="font-extrabold text-sm">معمل التحاليل الطبية</h3>
            <p className="text-xs text-slate-500 mt-1">{data.labTests.length} تحليل وباقة فحص</p>
          </button>
        )}

        {flags.radiology_imaging && (
          <button
            type="button"
            onClick={() => onSelectTab('radiology')}
            className="text-right p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-500 shadow-sm hover:shadow-md transition group"
          >
            <div className="w-11 h-11 rounded-xl bg-indigo-50 dark:bg-indigo-950 text-indigo-600 flex items-center justify-center mb-3 group-hover:scale-105 transition">
              <Scan className="w-6 h-6" />
            </div>
            <h3 className="font-extrabold text-sm">قسم الأشعة المتكامل</h3>
            <p className="text-xs text-slate-500 mt-1">
              {data.radiologyExams.length} فحص (X-Ray / CT / MRI / تداخلية)
            </p>
          </button>
        )}

        {flags.dialysis_specialized && (
          <button
            type="button"
            onClick={() => onSelectTab('dialysis')}
            className="text-right p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-rose-500 shadow-sm hover:shadow-md transition group"
          >
            <div className="w-11 h-11 rounded-xl bg-rose-50 dark:bg-rose-950 text-rose-600 flex items-center justify-center mb-3 group-hover:scale-105 transition">
              <HeartPulse className="w-6 h-6" />
            </div>
            <h3 className="font-extrabold text-sm">الغسيل الكلوي والرعاية</h3>
            <p className="text-xs text-slate-500 mt-1">{data.dialysisServices.length} وحدة وجلسة متخصصة</p>
          </button>
        )}

        {flags.veterinary_clinic && (
          <button
            type="button"
            onClick={() => onSelectTab('veterinary')}
            className="text-right p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-amber-500 shadow-sm hover:shadow-md transition group"
          >
            <div className="w-11 h-11 rounded-xl bg-amber-50 dark:bg-amber-950 text-amber-600 flex items-center justify-center mb-3 group-hover:scale-105 transition">
              <PawPrint className="w-6 h-6" />
            </div>
            <h3 className="font-extrabold text-sm">المستشفى والعيادة البيطرية</h3>
            <p className="text-xs text-slate-500 mt-1">{data.vetServices.length} خدمة كشف وتطعيم وجراحة</p>
          </button>
        )}
      </section>

      {/* Featured Doctors */}
      {flags.clinics_consultations && visibleDoctors.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-black">نخبة الأطباء والاستشاريين</h2>
            <button
              type="button"
              onClick={() => onSelectTab('clinics')}
              className="text-xs font-bold text-teal-600 hover:underline"
            >
              عرض كل الأطباء وحجز موعد ←
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {visibleDoctors.slice(0, 6).map((doc) => {
              const spec = data.specialties.find((s) => s.id === doc.specialtyId);
              return (
                <div
                  key={doc.id}
                  className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 flex flex-col justify-between gap-3 shadow-sm"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-extrabold text-sm">{doc.nameAr}</h3>
                        <p className="text-xs text-teal-700 dark:text-teal-400 font-semibold">{doc.titleAr}</p>
                      </div>
                      <span className="px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-[11px] font-bold">
                        {spec?.nameAr || 'تخصصي'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-2 line-clamp-2">{doc.bioAr}</p>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
                    <div>
                      <span className="text-slate-500">الكشف: </span>
                      <strong className="text-teal-700 dark:text-teal-300">{doc.consultationPrice} EGP</strong>
                      <span className="text-slate-400 mx-1.5">|</span>
                      <span className="text-slate-500">إعادة: </span>
                      <strong>{doc.followupPrice} EGP</strong>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectSpecialty(doc.specialtyId);
                        onSelectTab(doc.sector === 'vet' ? 'veterinary' : 'clinics');
                      }}
                      className="px-3 py-1.5 rounded-xl bg-teal-600 text-white font-bold hover:bg-teal-700"
                    >
                      حجز
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
};
