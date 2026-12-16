import React, { useState } from 'react';
import {
  CheckCircle2,
  KeyRound,
  Lock,
  Package,
  RotateCcw,
  ShieldAlert,
  Unlock,
} from 'lucide-react';
import { api } from '../services/api';
import { ALL_FEATURE_KEYS, BUNDLE_PRESETS, FEATURE_META } from '../services/seedData';
import type { BootstrapData, BundlePresetId, FeatureKey } from '../types';

interface OwnerFeatureLocksViewProps {
  data: BootstrapData;
  onRefresh: () => Promise<void>;
}

const FEATURE_CATEGORIES = [
  'القطاع الرئيسي',
  'المستشفى والعيادات',
  'الطواقم والأمن والصيدلية',
  'التشخيص والرعاية',
  'الإدارة والتقارير',
];

export const OwnerFeatureLocksView: React.FC<OwnerFeatureLocksViewProps> = ({
  data,
  onRefresh,
}) => {
  const [masterPassword, setMasterPassword] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [busy, setBusy] = useState(false);

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setBusy(true);
    try {
      const ok = await api.verifyOwnerMaster(masterPassword);
      if (!ok) {
        setErrorMsg('كلمة المرور الرئيسية للمالك غير صحيحة.');
      } else {
        setUnlocked(true);
        setStatusMsg('تم التحقق وفتح بوابة التحكم الصارمة للمالك بنجاح.');
      }
    } finally {
      setBusy(false);
    }
  };

  const handleToggleFeature = async (key: FeatureKey) => {
    setErrorMsg('');
    setBusy(true);
    try {
      const nextVal = !data.featureFlags[key];
      await api.updateFeatureFlags(masterPassword, { [key]: nextVal });
      await onRefresh();
      setStatusMsg(`تم ${nextVal ? 'فتح' : 'قفل وإزالة'} (${FEATURE_META[key].titleAr}) بنجاح.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'تعذر تحديث الميزة.');
    } finally {
      setBusy(false);
    }
  };

  const handleApplyPreset = async (presetId: BundlePresetId) => {
    setErrorMsg('');
    setBusy(true);
    try {
      await api.applyPreset(masterPassword, presetId);
      await onRefresh();
      setStatusMsg(`تم تطبيق (${BUNDLE_PRESETS[presetId].nameAr}) وإعادة بناء الواجهة فوراً.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'تعذر تطبيق الباقة.');
    } finally {
      setBusy(false);
    }
  };

  const handleResetDemo = async () => {
    await api.restoreDemoData();
    await onRefresh();
    setStatusMsg('تمت استعادة البيانات الافتراضية الكاملة بنجاح.');
  };

  if (!unlocked) {
    return (
      <div className="max-w-lg mx-auto rounded-3xl bg-white dark:bg-slate-900 border border-amber-200 dark:border-amber-800 p-7 shadow-lg space-y-5">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-amber-100 dark:bg-amber-950 text-amber-600 flex items-center justify-center">
            <Lock className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-black">قفل وفتح الأقسام والمميزات (Master Feature Gate)</h2>
            <p className="text-xs text-slate-500">
              محمي بكلمة المرور الرئيسية للمالك (OWNER_MASTER_PASSWORD). أي ميزة مقفولة تُحجب وتُزال كلياً من واجهة العميل ومن الخادم.
            </p>
          </div>
        </div>

        {errorMsg && (
          <div className="rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 p-3 text-xs font-bold text-rose-700 dark:text-rose-300 flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleUnlock} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold flex items-center gap-1.5">
              <KeyRound className="w-4 h-4 text-amber-600" />
              كلمة المرور الرئيسية للمالك
            </label>
            <input
              type="password"
              required
              dir="ltr"
              value={masterPassword}
              onChange={(e) => setMasterPassword(e.target.value)}
              placeholder="OWNER_MASTER_PASSWORD"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-bold"
            />
          </div>
          <button
            type="submit"
            disabled={busy}
            className="w-full py-3 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-extrabold text-sm flex items-center justify-center gap-2"
          >
            <Unlock className="w-4 h-4" />
            <span>{busy ? 'جاري التحقق...' : 'فتح لوحة تحكم المميزات والباقات'}</span>
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-gradient-to-l from-amber-600 to-amber-700 text-white p-5 flex flex-wrap items-center justify-between gap-4 shadow-md">
        <div>
          <h2 className="text-xl font-black flex items-center gap-2">
            <Unlock className="w-5 h-5" />
            قفل وفتح الأقسام والمميزات (Master Feature Gate)
          </h2>
          <p className="text-xs text-amber-100 mt-1">
            القفل صارم وحقيقي: أي قسم مقفول يُحذف كلياً من القوائم الجانبية والعلوية والأيقونات والحجز والإدارة ومن API الخادم.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleResetDemo}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-bold"
          >
            <RotateCcw className="w-4 h-4" /> استعادة الافتراضي
          </button>
          <button
            type="button"
            onClick={() => {
              setUnlocked(false);
              setMasterPassword('');
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900/60 hover:bg-slate-900 text-xs font-bold"
          >
            <Lock className="w-4 h-4" /> قفل البوابة
          </button>
        </div>
      </div>

      {statusMsg && (
        <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 px-4 py-3 text-xs font-bold text-emerald-800 dark:text-emerald-200 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{statusMsg}</span>
        </div>
      )}

      {/* 6 One-Click Bundle Presets */}
      <section className="space-y-3">
        <h3 className="font-black text-base flex items-center gap-2">
          <Package className="w-5 h-5 text-amber-600" />
          الباقات التجارية الجاهزة بضغطة واحدة (Bundle Presets)
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {(Object.keys(BUNDLE_PRESETS) as BundlePresetId[]).map((pid) => {
            const p = BUNDLE_PRESETS[pid];
            const activeCount = Object.values(p.flags).filter(Boolean).length;
            return (
              <button
                key={pid}
                type="button"
                disabled={busy}
                onClick={() => handleApplyPreset(pid)}
                className="text-right rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-amber-500 p-4 space-y-2 shadow-sm transition"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-extrabold text-sm text-amber-700 dark:text-amber-300">
                    {p.nameAr}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950 text-[11px] font-bold text-amber-700 dark:text-amber-300 shrink-0">
                    {activeCount}/15 مفتوح
                  </span>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">{p.descriptionAr}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* 15 Granular Toggle Switches grouped by Sector */}
      <section className="space-y-5">
        <h3 className="font-black text-base">
          مفاتيح القفل والفتح المستقلة لكل قطاع وميزة (15 مفتاحاً — Hard Lock)
        </h3>

        {FEATURE_CATEGORIES.map((catName) => {
          const keysInCat = ALL_FEATURE_KEYS.filter((k) => FEATURE_META[k].category === catName);
          return (
            <div key={catName} className="space-y-2.5">
              <h4 className="text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                {catName}
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {keysInCat.map((key) => {
                  const meta = FEATURE_META[key];
                  const enabled = data.featureFlags[key];
                  return (
                    <div
                      key={key}
                      className={`rounded-2xl border p-4 flex items-center justify-between gap-4 transition ${
                        enabled
                          ? 'bg-white dark:bg-slate-900 border-emerald-200 dark:border-emerald-900'
                          : 'bg-slate-100/80 dark:bg-slate-900/50 border-rose-200 dark:border-rose-900/60'
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-extrabold text-sm">{meta.titleAr}</span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                              enabled
                                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                                : 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                            }`}
                          >
                            {enabled ? 'مفتوح' : 'مقفول ومخفي'}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500">{meta.descriptionAr}</p>
                      </div>

                      <button
                        type="button"
                        role="switch"
                        aria-checked={enabled}
                        disabled={busy}
                        onClick={() => handleToggleFeature(key)}
                        className={`relative inline-flex h-7 w-14 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                          enabled ? 'bg-emerald-600' : 'bg-slate-400 dark:bg-slate-700'
                        }`}
                      >
                        <span
                          className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow transition ${
                            enabled ? '-translate-x-7' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
};
