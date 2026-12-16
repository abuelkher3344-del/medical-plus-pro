import React, { useState } from 'react';
import {
  Activity,
  Building2,
  CalendarCheck,
  Clock,
  FlaskConical,
  HeartHandshake,
  HeartPulse,
  Hospital,
  MapPin,
  PawPrint,
  Phone,
  Pill,
  Scan,
  Shield,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  UserCheck,
  Users,
} from 'lucide-react';
import { FACILITY_TYPE_LABELS, getEffectiveFlags } from '../services/seedData';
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
  const eff = getEffectiveFlags(data.featureFlags);
  const fac = data.facility;

  const visibleDoctors = data.doctors.filter((d) =>
    sectorFilter === 'all' ? true : d.sector === sectorFilter
  );

  const sectorCards: Array<{
    tab: NavTab;
    title: string;
    subtitle: string;
    icon: React.ReactNode;
    colorClass: string;
    show: boolean;
  }> = [
    {
      tab: 'hospital',
      title: 'قسم المستشفى',
      subtitle: `${data.hospitalServices.length} وحدة (داخلي / طوارئ / عمليات / رعاية)`,
      icon: <Hospital className="w-6 h-6" />,
      colorClass: 'bg-cyan-50 dark:bg-cyan-950 text-cyan-600',
      show: eff.hospital,
    },
    {
      tab: 'clinics',
      title: 'قسم العيادات',
      subtitle: `${data.specialties.filter((s) => s.sector === 'human').length} تخصصاً طبياً للكشوفات`,
      icon: <Stethoscope className="w-6 h-6" />,
      colorClass: 'bg-teal-50 dark:bg-teal-950 text-teal-600',
      show: eff.clinics,
    },
    {
      tab: 'doctors',
      title: 'قسم الأطباء',
      subtitle: `${data.doctors.length} طبيب واستشاري بجدول مستقل`,
      icon: <UserCheck className="w-6 h-6" />,
      colorClass: 'bg-emerald-50 dark:bg-emerald-950 text-emerald-600',
      show: eff.doctors,
    },
    {
      tab: 'nursing',
      title: 'قسم التمريض',
      subtitle: `${data.staffMembers.filter((s) => s.division === 'nursing').length} ممرض وممرضة مسجلين`,
      icon: <HeartHandshake className="w-6 h-6" />,
      colorClass: 'bg-teal-50 dark:bg-teal-950 text-teal-700',
      show: eff.nursing,
    },
    {
      tab: 'pharmacy',
      title: 'قسم الصيدلية',
      subtitle: `${data.pharmacyItems.length} صنف دوائي ومستلزمات طبية`,
      icon: <Pill className="w-6 h-6" />,
      colorClass: 'bg-emerald-50 dark:bg-emerald-950 text-emerald-700',
      show: eff.pharmacy,
    },
    {
      tab: 'security',
      title: 'قسم الأمن والسكيورتي',
      subtitle: `${data.staffMembers.filter((s) => s.division === 'security').length} أفراد أمن وبوابات`,
      icon: <Shield className="w-6 h-6" />,
      colorClass: 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-amber-400',
      show: eff.security,
    },
    {
      tab: 'staff_hr',
      title: 'قسم الموظفين والإداريين',
      subtitle: `${data.staffMembers.length} موظف بالرقم القومي و30 وظيفة`,
      icon: <Users className="w-6 h-6" />,
      colorClass: 'bg-sky-50 dark:bg-sky-950 text-sky-700',
      show: eff.staffHr,
    },
    {
      tab: 'lab',
      title: 'معمل التحاليل الطبية',
      subtitle: `${data.labTests.length} تحليل وباقة فحص`,
      icon: <FlaskConical className="w-6 h-6" />,
      colorClass: 'bg-sky-50 dark:bg-sky-950 text-sky-600',
      show: eff.lab,
    },
    {
      tab: 'radiology',
      title: 'قسم الأشعة المتكامل',
      subtitle: `${data.radiologyExams.length} فحص (X-Ray / CT / MRI / تداخلية)`,
      icon: <Scan className="w-6 h-6" />,
      colorClass: 'bg-indigo-50 dark:bg-indigo-950 text-indigo-600',
      show: eff.radiology,
    },
    {
      tab: 'dialysis',
      title: 'الغسيل الكلوي والرعاية',
      subtitle: `${data.dialysisServices.length} وحدة وجلسة متخصصة`,
      icon: <HeartPulse className="w-6 h-6" />,
      colorClass: 'bg-rose-50 dark:bg-rose-950 text-rose-600',
      show: eff.dialysis,
    },
    {
      tab: 'veterinary',
      title: 'المستشفى والعيادة البيطرية',
      subtitle: `${data.vetServices.length} خدمة كشف وتطعيم وجراحة`,
      icon: <PawPrint className="w-6 h-6" />,
      colorClass: 'bg-amber-50 dark:bg-amber-950 text-amber-600',
      show: eff.vet,
    },
  ];

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-l from-teal-700 via-teal-800 to-emerald-900 text-white p-6 md:p-8 shadow-xl">
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-sm text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>
                {FACILITY_TYPE_LABELS[fac.facilityType]} • الجنيه المصري EGP
                {!eff.human && eff.vet ? ' • الوضع البيطري الحصري' : ''}
                {eff.human && !eff.vet ? ' • الوضع الطبي البشري الحصري' : ''}
              </span>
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
            {eff.clinics && (
              <button
                type="button"
                onClick={() => onSelectTab('clinics')}
                className="px-5 py-3 rounded-2xl bg-white text-teal-800 font-extrabold text-sm shadow-lg hover:bg-teal-50 flex items-center justify-center gap-2"
              >
                <CalendarCheck className="w-4 h-4" />
                احجز كشفك الآن
              </button>
            )}
            {!eff.human && eff.vet && (
              <button
                type="button"
                onClick={() => onSelectTab('veterinary')}
                className="px-5 py-3 rounded-2xl bg-amber-400 text-slate-900 font-extrabold text-sm shadow-lg hover:bg-amber-300 flex items-center justify-center gap-2"
              >
                <PawPrint className="w-4 h-4" />
                احجز بالعيادة البيطرية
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

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 bg-white dark:bg-slate-900 p-1.5 rounded-2xl border border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={() => setSectorFilter('all')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition ${
              sectorFilter === 'all' ? 'bg-teal-600 text-white' : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            المتاح بالمنظومة
          </button>
          {eff.human && (
            <button
              type="button"
              onClick={() => setSectorFilter('human')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition ${
                sectorFilter === 'human' ? 'bg-teal-600 text-white' : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              القطاع الطبي البشري
            </button>
          )}
          {eff.vet && (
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

      {/* Independent Sector Cards (Only enabled modules exist in DOM!) */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {sectorCards
          .filter((c) => c.show)
          .map((c) => (
            <button
              key={c.tab}
              type="button"
              onClick={() => onSelectTab(c.tab)}
              className="text-right p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-teal-500 shadow-sm hover:shadow-md transition group"
            >
              <div className={`w-11 h-11 rounded-xl ${c.colorClass} flex items-center justify-center mb-3 group-hover:scale-105 transition`}>
                {c.icon}
              </div>
              <h3 className="font-extrabold text-sm">{c.title}</h3>
              <p className="text-xs text-slate-500 mt-1">{c.subtitle}</p>
            </button>
          ))}
      </section>

      {/* Featured Doctors */}
      {eff.doctors && visibleDoctors.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-black">نخبة الأطباء والاستشاريين</h2>
            <button
              type="button"
              onClick={() => onSelectTab('doctors')}
              className="text-xs font-bold text-teal-600 hover:underline"
            >
              فتح قسم الأطباء وجداولهم ←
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
                        <p className="text-xs text-teal-700 dark:text-teal-400 font-semibold">
                          {doc.rankAr || 'استشاري'} • {doc.titleAr}
                        </p>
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
