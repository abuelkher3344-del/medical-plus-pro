import React, { useState } from 'react';
import { CheckCircle2, PackageCheck, Pill, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { api } from '../services/api';
import { getCairoFutureDateStr } from '../services/seedData';
import type { BootstrapData, CartItem, PharmacyItem, UserAccount } from '../types';

interface PharmacyDivisionViewProps {
  data: BootstrapData;
  user: UserAccount | null;
  onAddToCart: (item: Omit<CartItem, 'cartId'>) => void;
  onRefresh: () => Promise<void>;
}

const PHARM_CATS: Array<'الكل' | PharmacyItem['category']> = [
  'الكل',
  'أدوية',
  'مستلزمات طبية',
  'محاليل وحقن',
  'عناية وطوارئ',
];

export const PharmacyDivisionView: React.FC<PharmacyDivisionViewProps> = ({
  data,
  user,
  onAddToCart,
  onRefresh,
}) => {
  const [cat, setCat] = useState<'الكل' | PharmacyItem['category']>('الكل');
  const [search, setSearch] = useState('');
  const [notice, setNotice] = useState('');
  const [form, setForm] = useState({
    code: '',
    nameAr: '',
    category: 'أدوية' as PharmacyItem['category'],
    stockQty: 30,
    priceEgp: 120,
    requiresPrescription: false,
  });

  const canManage = user && (user.role === 'owner' || user.role === 'admin' || user.role === 'staff');

  const filtered = data.pharmacyItems.filter((p) => {
    if (cat !== 'الكل' && p.category !== cat) return false;
    if (search.trim() && !p.nameAr.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-black flex items-center gap-2">
              <Pill className="w-5 h-5 text-emerald-600" />
              قسم الصيدلية والمستلزمات الطبية ({data.pharmacyItems.length})
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              صرف الأدوية والمستلزمات الطبية بالجنيه المصري (EGP) ومتابعة المخزون وإضافتها لفاتورة المريض الموحدة.
            </p>
          </div>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="بحث باسم الدواء أو المستلزم..."
            className="px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs min-w-[220px]"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {PHARM_CATS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCat(c)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold ${
                cat === c ? 'bg-emerald-600 text-white' : 'bg-slate-100 dark:bg-slate-800'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {notice && (
        <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 p-3 text-xs font-bold text-emerald-800 dark:text-emerald-200 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" /> {notice}
        </div>
      )}

      {canManage && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            await api.savePharmacyItem(form);
            setForm({ ...form, code: '', nameAr: '' });
            await onRefresh();
            setNotice('تم حفظ الصنف الدوائي في مخزون الصيدلية.');
          }}
          className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 grid grid-cols-1 sm:grid-cols-6 gap-2.5 text-xs items-center"
        >
          <input
            required
            placeholder="اسم الدواء / المستلزم *"
            value={form.nameAr}
            onChange={(e) => setForm({ ...form, nameAr: e.target.value })}
            className="sm:col-span-2 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
          />
          <select
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value as PharmacyItem['category'] })}
            className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-bold"
          >
            {PHARM_CATS.filter((c) => c !== 'الكل').map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <input
            type="number"
            required
            placeholder="الكمية"
            value={form.stockQty}
            onChange={(e) => setForm({ ...form, stockQty: Number(e.target.value) })}
            className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
          />
          <input
            type="number"
            required
            placeholder="السعر EGP"
            value={form.priceEgp}
            onChange={(e) => setForm({ ...form, priceEgp: Number(e.target.value) })}
            className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
          />
          <button
            type="submit"
            className="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold inline-flex items-center justify-center gap-1"
          >
            <Plus className="w-4 h-4" /> حفظ صنف
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((item) => (
          <div
            key={item.id}
            className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 flex flex-col justify-between gap-3 shadow-sm"
          >
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-[11px]">
                <span className="px-2 py-0.5 rounded-lg bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-bold">
                  {item.code} • {item.category}
                </span>
                <span className={`font-bold ${item.stockQty > 10 ? 'text-emerald-600' : 'text-amber-600'}`}>
                  المخزون: {item.stockQty}
                </span>
              </div>
              <h3 className="font-extrabold text-sm">{item.nameAr}</h3>
              <p className="text-xs text-slate-500">{item.notesAr}</p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <span className="font-black text-emerald-700 dark:text-emerald-300">
                {item.priceEgp} EGP
              </span>
              <div className="flex items-center gap-1.5">
                {canManage && item.stockQty > 0 && (
                  <button
                    type="button"
                    onClick={async () => {
                      await api.dispensePharmacyItem(item.id, 1);
                      await onRefresh();
                      setNotice(`تم صرف وحدة واحدة من (${item.nameAr}).`);
                    }}
                    className="px-2.5 py-1.5 rounded-xl bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 text-xs font-bold inline-flex items-center gap-1"
                  >
                    <PackageCheck className="w-3.5 h-3.5" /> صرف 1
                  </button>
                )}
                <button
                  type="button"
                  disabled={item.stockQty <= 0}
                  onClick={() => {
                    onAddToCart({
                      category: 'pharmacy',
                      serviceId: item.id,
                      serviceName: `صيدلية: ${item.nameAr}`,
                      resourceKey: `pharmacy:${item.id}`,
                      resourceLabel: 'الصيدلية الرئيسية',
                      branchId: data.branches[0]?.id || 'br-maadi',
                      appointmentDate: getCairoFutureDateStr(0),
                      startTime: '12:00',
                      durationMinutes: 10,
                      priceEgp: item.priceEgp,
                      visitType: 'procedure',
                      notes: item.requiresPrescription ? 'يتطلب روشتة طبية' : '',
                    });
                    setNotice(`تمت إضافة (${item.nameAr}) إلى السلة.`);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white text-xs font-bold inline-flex items-center gap-1"
                >
                  <ShoppingBag className="w-3.5 h-3.5" /> للسلة
                </button>
                {user && (user.role === 'owner' || user.role === 'admin') && (
                  <button
                    type="button"
                    onClick={async () => {
                      await api.deletePharmacyItem(item.id);
                      await onRefresh();
                    }}
                    className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
