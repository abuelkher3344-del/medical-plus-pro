import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  MessageCircle,
  Printer,
  ShoppingCart,
  Trash2,
} from 'lucide-react';
import { PrintableInvoiceA4 } from '../components/PrintableInvoiceA4';
import { api } from '../services/api';
import type { Booking, BootstrapData, CartItem, UserAccount } from '../types';

interface CartInvoiceViewProps {
  data: BootstrapData;
  user: UserAccount | null;
  cart: CartItem[];
  onRemoveItem: (cartId: string) => void;
  onClearCart: () => void;
  onBookingCreated: () => void;
}

export const CartInvoiceView: React.FC<CartInvoiceViewProps> = ({
  data,
  user,
  cart,
  onRemoveItem,
  onClearCart,
  onBookingCreated,
}) => {
  const [patientName, setPatientName] = useState(user?.fullName || '');
  const [patientPhone, setPatientPhone] = useState(user?.phone || '');
  const [petInfo, setPetInfo] = useState('');
  const [branchId, setBranchId] = useState(data.branches[0]?.id || 'br-maadi');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmed, setConfirmed] = useState<{ booking: Booking; whatsappUrl: string } | null>(null);

  const subtotal = cart.reduce((s, i) => s + i.priceEgp, 0);
  const hasVetItem = cart.some((i) => i.category === 'vet');

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);
    try {
      const res = await api.createBooking({
        patientName,
        patientPhone,
        petInfo,
        branchId,
        notes,
        items: cart,
      });
      setConfirmed(res);
      onClearCart();
      onBookingCreated();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'تعذر إتمام الحجز.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="no-print rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-black flex items-center gap-2">
            <ShoppingCart className="w-5 h-5 text-teal-600" />
            سلة الخدمات الموحدة والفاتورة (EGP)
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            اجمع الكشوفات والتحاليل والأشعة والغسيل الكلوي والخدمات البيطرية في فاتورة واحدة مع التحقق اللحظي من عدم التداخل.
          </p>
        </div>
        {cart.length > 0 && (
          <button
            type="button"
            onClick={onClearCart}
            className="text-xs font-bold text-rose-600 hover:underline"
          >
            إفراغ السلة
          </button>
        )}
      </div>

      {confirmed && (
        <div className="space-y-4">
          <div className="no-print rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-emerald-800 dark:text-emerald-200 font-bold text-sm">
              <CheckCircle2 className="w-6 h-6 shrink-0" />
              <span>
                تم تأكيد الحجز الموحد بنجاح! الرقم المرجعي:{' '}
                <strong dir="ltr">{confirmed.booking.referenceCode}</strong>
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              <a
                href={confirmed.whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
              >
                <MessageCircle className="w-4 h-4" />
                إرسال عبر واتساب
              </a>
              {data.featureFlags.reports_a4_print && (
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold"
                >
                  <Printer className="w-4 h-4" />
                  طباعة الفاتورة A4
                </button>
              )}
            </div>
          </div>

          <PrintableInvoiceA4
            booking={confirmed.booking}
            facility={data.facility}
            branches={data.branches}
          />
        </div>
      )}

      {!confirmed && cart.length === 0 && (
        <div className="no-print rounded-2xl bg-white dark:bg-slate-900 border border-dashed border-slate-300 dark:border-slate-700 p-10 text-center space-y-2">
          <ShoppingCart className="w-10 h-10 text-slate-300 mx-auto" />
          <div className="font-bold text-slate-600 dark:text-slate-300">السلة فارغة حالياً</div>
          <p className="text-xs text-slate-500">
            تصفح العيادات أو معمل التحاليل أو الأشعة أو الغسيل الكلوي أو البيطري وأضف الخدمات المطلوبة.
          </p>
        </div>
      )}

      {cart.length > 0 && (
        <div className="no-print grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Items List */}
          <div className="lg:col-span-2 space-y-3">
            {cart.map((item) => (
              <div
                key={item.cartId}
                className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 flex flex-wrap items-center justify-between gap-3"
              >
                <div>
                  <h4 className="font-extrabold text-sm">{item.serviceName}</h4>
                  <div className="text-xs text-slate-500 mt-0.5">
                    {item.resourceLabel} • <span dir="ltr">{item.appointmentDate}</span> الساعة{' '}
                    <strong dir="ltr">{item.startTime}</strong> ({item.durationMinutes} دقيقة)
                  </div>
                  {item.notes && (
                    <div className="text-[11px] text-teal-700 dark:text-teal-400 mt-1">
                      ملاحظة/تحضير: {item.notes}
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-black text-teal-700 dark:text-teal-300">
                    {item.priceEgp.toLocaleString('en-US')} EGP
                  </span>
                  <button
                    type="button"
                    onClick={() => onRemoveItem(item.cartId)}
                    className="p-2 rounded-xl text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/50"
                    title="حذف من السلة"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Patient & Checkout Form */}
          <form
            onSubmit={handleCheckout}
            className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4 h-fit"
          >
            <h3 className="font-black text-base border-b border-slate-100 dark:border-slate-800 pb-2">
              بيانات تأكيد الحجز والفاتورة
            </h3>

            {errorMsg && (
              <div className="rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 p-3 text-xs font-bold text-rose-700 dark:text-rose-300 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="space-y-1">
              <label className="text-xs font-bold">اسم المريض / العميل *</label>
              <input
                type="text"
                required
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
                placeholder="الاسم الثلاثي"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold">رقم الهاتف المصري (واتساب) *</label>
              <input
                type="tel"
                required
                dir="ltr"
                value={patientPhone}
                onChange={(e) => setPatientPhone(e.target.value)}
                placeholder="010XXXXXXXX"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
            </div>

            {data.featureFlags.multi_branch && data.branches.length > 1 && (
              <div className="space-y-1">
                <label className="text-xs font-bold">الفرع</label>
                <select
                  value={branchId}
                  onChange={(e) => setBranchId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                >
                  {data.branches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.nameAr}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {hasVetItem && (
              <div className="space-y-1">
                <label className="text-xs font-bold">بيانات الحيوان الأليف</label>
                <input
                  type="text"
                  value={petInfo}
                  onChange={(e) => setPetInfo(e.target.value)}
                  placeholder="النوع / العمر / الاسم"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                />
              </div>
            )}

            <div className="space-y-1">
              <label className="text-xs font-bold">ملاحظات إضافية</label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="أي ملاحظات طبية أو تحضيرية..."
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
            </div>

            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
              <div className="flex justify-between text-sm font-black">
                <span>الإجمالي المستحق:</span>
                <span className="text-teal-700 dark:text-teal-300">
                  {subtotal.toLocaleString('en-US')} ج.م (EGP)
                </span>
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-extrabold text-sm shadow-md"
              >
                {submitting ? 'جاري التحقق والتأكيد...' : 'تأكيد الحجز وإصدار الفاتورة A4'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
