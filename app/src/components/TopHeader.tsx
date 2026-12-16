import React, { useMemo, useState } from 'react';
import {
  ChevronDown,
  Lock,
  Menu,
  Moon,
  Printer,
  Search,
  ShoppingCart,
  Sun,
  UserCheck,
  UserPlus,
} from 'lucide-react';
import { getEffectiveFlags } from '../services/seedData';
import type { BootstrapData, NavTab, UserAccount } from '../types';

interface TopHeaderProps {
  data: BootstrapData;
  user: UserAccount | null;
  darkMode: boolean;
  onToggleTheme: () => void;
  onOpenMobileMenu: () => void;
  onSelectTab: (tab: NavTab) => void;
  onSelectSpecialty: (specId: string) => void;
  cartCount: number;
  cartTotalEgp: number;
  storageMode: 'sqlite' | 'pwa-local';
}

const ROLE_AR: Record<string, string> = {
  owner: 'المالك',
  admin: 'إدارة المنشأة',
  staff: 'استقبال/طاقم',
  patient: 'مريض/عميل',
};

export const TopHeader: React.FC<TopHeaderProps> = ({
  data,
  user,
  darkMode,
  onToggleTheme,
  onOpenMobileMenu,
  onSelectTab,
  onSelectSpecialty,
  cartCount,
  cartTotalEgp,
  storageMode,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);

  const eff = getEffectiveFlags(data.featureFlags);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const results: Array<{ id: string; label: string; sub: string; tab: NavTab; price?: number; specId?: string }> = [];

    for (const sp of data.specialties) {
      if (sp.nameAr.toLowerCase().includes(q) || sp.nameEn.toLowerCase().includes(q)) {
        results.push({
          id: sp.id,
          label: `تخصص: ${sp.nameAr}`,
          sub: sp.sector === 'vet' ? 'القسم البيطري' : 'التخصصات الطبية',
          tab: sp.sector === 'vet' ? 'veterinary' : 'clinics',
          specId: sp.id,
        });
      }
    }
    for (const d of data.doctors) {
      if (d.nameAr.toLowerCase().includes(q) || d.titleAr.toLowerCase().includes(q) || (d.rankAr || '').toLowerCase().includes(q)) {
        results.push({
          id: d.id,
          label: `${d.nameAr} (${d.rankAr || 'استشاري'})`,
          sub: d.titleAr,
          tab: 'doctors',
          price: d.consultationPrice,
          specId: d.specialtyId,
        });
      }
    }
    for (const h of data.hospitalServices) {
      if (h.nameAr.toLowerCase().includes(q) || h.wingCategory.toLowerCase().includes(q)) {
        results.push({ id: h.id, label: h.nameAr, sub: `المستشفى • ${h.wingCategory}`, tab: 'hospital', price: h.priceEgp });
      }
    }
    for (const p of data.pharmacyItems) {
      if (p.nameAr.toLowerCase().includes(q) || p.code.toLowerCase().includes(q)) {
        results.push({ id: p.id, label: p.nameAr, sub: `الصيدلية • ${p.category}`, tab: 'pharmacy', price: p.priceEgp });
      }
    }
    for (const l of data.labTests) {
      if (l.nameAr.toLowerCase().includes(q) || l.code.toLowerCase().includes(q)) {
        results.push({ id: l.id, label: l.nameAr, sub: `معمل التحاليل • ${l.category}`, tab: 'lab', price: l.priceEgp });
      }
    }
    for (const r of data.radiologyExams) {
      if (r.nameAr.toLowerCase().includes(q) || r.tier.toLowerCase().includes(q)) {
        results.push({ id: r.id, label: r.nameAr, sub: `الأشعة • ${r.tier}`, tab: 'radiology', price: r.priceEgp });
      }
    }
    for (const ds of data.dialysisServices) {
      if (ds.nameAr.toLowerCase().includes(q)) {
        results.push({ id: ds.id, label: ds.nameAr, sub: ds.category, tab: 'dialysis', price: ds.priceEgp });
      }
    }
    for (const vs of data.vetServices) {
      if (vs.nameAr.toLowerCase().includes(q)) {
        results.push({ id: vs.id, label: vs.nameAr, sub: `بيطري • ${vs.category}`, tab: 'veterinary', price: vs.priceEgp });
      }
    }
    return results.slice(0, 12);
  }, [searchQuery, data]);

  const quickLinks: Array<{ id: NavTab; label: string; show: boolean }> = [
    { id: 'hospital', label: 'قسم المستشفى', show: eff.hospital },
    { id: 'clinics', label: 'قسم العيادات', show: eff.clinics },
    { id: 'doctors', label: 'قسم الأطباء', show: eff.doctors },
    { id: 'nursing', label: 'قسم التمريض', show: eff.nursing },
    { id: 'pharmacy', label: 'قسم الصيدلية', show: eff.pharmacy },
    { id: 'security', label: 'الأمن والسكيورتي', show: eff.security },
    { id: 'staff_hr', label: 'الموظفين والإداريين', show: eff.staffHr },
    { id: 'lab', label: 'معمل التحاليل', show: eff.lab },
    { id: 'radiology', label: 'قسم الأشعة', show: eff.radiology },
    { id: 'dialysis', label: 'الغسيل الكلوي', show: eff.dialysis },
    { id: 'veterinary', label: 'القطاع البيطري', show: eff.vet },
  ];

  return (
    <header className="no-print sticky top-0 z-30 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md">
      <div className="px-4 lg:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="lg:hidden p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200"
            aria-label="فتح القائمة"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300 border border-teal-200 dark:border-teal-800 text-sm font-bold hover:bg-teal-100 dark:hover:bg-teal-900/60"
            >
              <span>الأقسام والقطاعات</span>
              <ChevronDown className="w-4 h-4" />
            </button>

            {menuOpen && (
              <>
                <div className="fixed inset-0 z-20" onClick={() => setMenuOpen(false)} />
                <div className="absolute right-0 mt-2 w-80 max-h-[75vh] overflow-y-auto rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl p-3 z-30 space-y-3">
                  <div>
                    <div className="text-xs font-extrabold text-slate-400 px-2 mb-1.5">القطاعات المفعّلة</div>
                    <div className="grid grid-cols-2 gap-1.5">
                      {quickLinks
                        .filter((q) => q.show)
                        .map((q) => (
                          <button
                            key={q.id}
                            type="button"
                            onClick={() => {
                              onSelectTab(q.id);
                              setMenuOpen(false);
                            }}
                            className="text-right px-2.5 py-2 rounded-lg text-xs font-bold bg-slate-50 dark:bg-slate-800 hover:bg-teal-50 dark:hover:bg-teal-950/60 truncate"
                          >
                            {q.label}
                          </button>
                        ))}
                    </div>
                  </div>

                  {data.specialties.length > 0 && (
                    <div>
                      <div className="text-xs font-extrabold text-slate-400 px-2 mb-1.5">التخصصات المتاحة</div>
                      <div className="grid grid-cols-2 gap-1">
                        {data.specialties.map((sp) => (
                          <button
                            key={sp.id}
                            type="button"
                            onClick={() => {
                              onSelectSpecialty(sp.id);
                              onSelectTab(sp.sector === 'vet' ? 'veterinary' : 'clinics');
                              setMenuOpen(false);
                            }}
                            className="text-right px-2.5 py-1.5 rounded-lg text-xs hover:bg-slate-100 dark:hover:bg-slate-800 truncate"
                          >
                            {sp.nameAr}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>

          <span className="hidden xl:inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
            {storageMode === 'sqlite' ? 'SQLite Live API' : 'PWA Offline Ready'}
          </span>
        </div>

        <div className="relative flex-1 min-w-[220px] max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="بحث فوري في الأقسام المفعّلة (طبيب، دواء، تحليل، أشعة...)"
            className="w-full pr-9 pl-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
          {searchResults.length > 0 && (
            <div className="absolute right-0 left-0 mt-1.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl z-40 max-h-80 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
              {searchResults.map((res) => (
                <button
                  key={`${res.tab}-${res.id}`}
                  type="button"
                  onClick={() => {
                    if (res.specId) onSelectSpecialty(res.specId);
                    onSelectTab(res.tab);
                    setSearchQuery('');
                  }}
                  className="w-full text-right px-4 py-2.5 hover:bg-teal-50 dark:hover:bg-slate-800 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="text-sm font-bold text-slate-900 dark:text-white">{res.label}</div>
                    <div className="text-xs text-slate-500">{res.sub}</div>
                  </div>
                  {res.price !== undefined && (
                    <span className="text-xs font-extrabold text-teal-700 dark:text-teal-300 whitespace-nowrap">
                      {res.price} EGP
                    </span>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onSelectTab('cart')}
            className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs sm:text-sm font-bold shadow-sm"
          >
            <ShoppingCart className="w-4 h-4" />
            <span>السلة ({cartCount})</span>
            <span className="hidden sm:inline border-r border-teal-400/50 pr-2">
              {cartTotalEgp.toLocaleString('en-US')} EGP
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            title={darkMode ? 'التبديل للوضع النهاري' : 'التبديل للوضع الليلي'}
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-amber-300 hover:bg-slate-100 dark:hover:bg-slate-700"
          >
            {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {eff.reports && (
            <button
              type="button"
              onClick={() => window.print()}
              title="طباعة الصفحة بصيغة A4"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-700"
            >
              <Printer className="w-4 h-4 text-teal-600" />
              <span>A4</span>
            </button>
          )}

          {eff.accounts || user ? (
            <button
              type="button"
              onClick={() => onSelectTab(user && user.role !== 'patient' ? 'admin' : 'auth')}
              className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-700"
            >
              {user ? (
                <>
                  <UserCheck className="w-4 h-4 text-emerald-600" />
                  <span className="max-w-[110px] truncate">{user.fullName.split(' ')[0]}</span>
                  <span className="hidden md:inline px-1.5 py-0.5 rounded bg-teal-100 dark:bg-teal-900/60 text-teal-800 dark:text-teal-300 text-[10px]">
                    {ROLE_AR[user.role] || user.role}
                  </span>
                </>
              ) : (
                <>
                  <UserPlus className="w-4 h-4 text-teal-600" />
                  <span>دخول / حساب</span>
                </>
              )}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onSelectTab('owner_locks')}
              title="بوابة المالك"
              className="p-2 rounded-xl border border-amber-200 dark:border-amber-800 text-amber-600 dark:text-amber-400"
            >
              <Lock className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
