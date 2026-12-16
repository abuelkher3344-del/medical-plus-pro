import React from 'react';
import {
  Activity,
  Building2,
  CalendarCheck,
  ChevronLeft,
  ChevronRight,
  FileBarChart2,
  FlaskConical,
  HeartHandshake,
  HeartPulse,
  Hospital,
  LayoutGrid,
  Lock,
  LogIn,
  PawPrint,
  Pill,
  Scan,
  Shield,
  ShieldCheck,
  ShoppingCart,
  Stethoscope,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { getEffectiveFlags } from '../services/seedData';
import type { FacilityConfig, FeatureFlagsMap, NavTab, UserAccount } from '../types';

interface SidebarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  facility: FacilityConfig;
  flags: FeatureFlagsMap;
  user: UserAccount | null;
  cartCount: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  facility,
  flags,
  user,
  cartCount,
}) => {
  const eff = getEffectiveFlags(flags);

  const navItems: Array<{
    id: NavTab;
    label: string;
    icon: React.ReactNode;
    visible: boolean;
    badge?: number | string;
    accent?: string;
  }> = [
    {
      id: 'home',
      label: 'لوحة الحجز والمستكشف',
      icon: <CalendarCheck className="w-5 h-5 shrink-0" />,
      visible: true,
    },
    {
      id: 'departments',
      label: 'الأقسام والتخصصات',
      icon: <LayoutGrid className="w-5 h-5 shrink-0" />,
      visible: eff.human || eff.vet,
    },
    {
      id: 'hospital',
      label: 'قسم المستشفى',
      icon: <Hospital className="w-5 h-5 shrink-0" />,
      visible: eff.hospital,
    },
    {
      id: 'clinics',
      label: 'قسم العيادات والكشوفات',
      icon: <Stethoscope className="w-5 h-5 shrink-0" />,
      visible: eff.clinics,
    },
    {
      id: 'doctors',
      label: 'قسم الأطباء والاستشاريين',
      icon: <UserCheck className="w-5 h-5 shrink-0" />,
      visible: eff.doctors,
    },
    {
      id: 'nursing',
      label: 'قسم التمريض',
      icon: <HeartHandshake className="w-5 h-5 shrink-0" />,
      visible: eff.nursing,
    },
    {
      id: 'pharmacy',
      label: 'قسم الصيدلية',
      icon: <Pill className="w-5 h-5 shrink-0" />,
      visible: eff.pharmacy,
    },
    {
      id: 'security',
      label: 'قسم الأمن والسكيورتي',
      icon: <Shield className="w-5 h-5 shrink-0" />,
      visible: eff.security,
    },
    {
      id: 'staff_hr',
      label: 'قسم الموظفين والإداريين',
      icon: <Users className="w-5 h-5 shrink-0" />,
      visible: eff.staffHr,
    },
    {
      id: 'lab',
      label: 'معمل التحاليل الطبية',
      icon: <FlaskConical className="w-5 h-5 shrink-0" />,
      visible: eff.lab,
    },
    {
      id: 'radiology',
      label: 'قسم الأشعة المتكامل',
      icon: <Scan className="w-5 h-5 shrink-0" />,
      visible: eff.radiology,
    },
    {
      id: 'dialysis',
      label: 'الغسيل الكلوي والرعاية',
      icon: <HeartPulse className="w-5 h-5 shrink-0" />,
      visible: eff.dialysis,
    },
    {
      id: 'veterinary',
      label: 'العيادة والمستشفى البيطري',
      icon: <PawPrint className="w-5 h-5 shrink-0" />,
      visible: eff.vet,
    },
    {
      id: 'cart',
      label: 'سلة الخدمات والفاتورة',
      icon: <ShoppingCart className="w-5 h-5 shrink-0" />,
      visible: true,
      badge: cartCount > 0 ? cartCount : undefined,
    },
    {
      id: 'reports',
      label: 'التقارير والطباعة A4',
      icon: <FileBarChart2 className="w-5 h-5 shrink-0" />,
      visible: eff.reports,
    },
    {
      id: 'auth',
      label: user ? 'حسابي وحجوزاتي' : 'الحسابات وتسجيل الدخول',
      icon: <LogIn className="w-5 h-5 shrink-0" />,
      visible: eff.accounts || Boolean(user),
    },
    {
      id: 'admin',
      label: 'لوحة الإدارة العامة',
      icon: <Building2 className="w-5 h-5 shrink-0" />,
      visible: Boolean(user && (user.role === 'owner' || user.role === 'admin' || user.role === 'staff')),
    },
    {
      id: 'owner_locks',
      label: 'بوابة المالك (قفل/فتح)',
      icon: <Lock className="w-5 h-5 shrink-0" />,
      visible: true,
      accent: 'text-amber-600 dark:text-amber-400',
    },
  ];

  const handleClick = (id: NavTab) => {
    onSelectTab(id);
    onCloseMobile();
  };

  return (
    <>
      {mobileOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-sm lg:hidden no-print"
        />
      )}

      <aside
        className={`no-print fixed lg:sticky top-0 right-0 z-50 h-screen flex flex-col border-l border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 transition-all duration-300 ${
          collapsed ? 'w-20' : 'w-72'
        } ${mobileOpen ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'}`}
      >
        <div className="flex items-center justify-between gap-2 px-4 py-4 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-600 to-emerald-600 text-white font-black flex items-center justify-center shrink-0 shadow-md">
              {facility.logoText || 'MP+'}
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <div className="font-extrabold text-sm text-slate-900 dark:text-white truncate">
                  {facility.nameAr}
                </div>
                <div className="text-[11px] text-teal-600 dark:text-teal-400 font-semibold truncate flex items-center gap-1">
                  <Activity className="w-3 h-3" />
                  {eff.human && eff.vet
                    ? 'قطاع بشري + بيطري EGP'
                    : eff.vet
                      ? 'القطاع البيطري فقط EGP'
                      : 'القطاع البشري فقط EGP'}
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onToggleCollapse}
            title={collapsed ? 'توسيع القائمة' : 'طي القائمة'}
            className="hidden lg:inline-flex p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            {collapsed ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={onCloseMobile}
            className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {navItems
            .filter((item) => item.visible)
            .map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleClick(item.id)}
                  title={collapsed ? item.label : undefined}
                  className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                    active
                      ? 'bg-teal-600 text-white shadow-sm shadow-teal-600/25'
                      : `text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 ${item.accent || ''}`
                  }`}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    {item.icon}
                    {!collapsed && <span className="truncate">{item.label}</span>}
                  </span>
                  {!collapsed && item.badge !== undefined && (
                    <span
                      className={`px-2 py-0.5 text-xs rounded-full font-bold ${
                        active
                          ? 'bg-white text-teal-700'
                          : 'bg-teal-100 text-teal-800 dark:bg-teal-900/50 dark:text-teal-300'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
        </nav>

        {!collapsed && (
          <div className="p-3 border-t border-slate-200 dark:border-slate-800">
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 p-3 text-xs space-y-1">
              <div className="flex items-center justify-between font-bold text-slate-700 dark:text-slate-200">
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  منع تداخل المواعيد
                </span>
                <span className="text-emerald-600 dark:text-emerald-400">مشدّد</span>
              </div>
              <div className="text-slate-500 dark:text-slate-400 truncate">
                هاتف: {facility.phone} • {facility.currency}
              </div>
            </div>
          </div>
        )}
      </aside>
    </>
  );
};
