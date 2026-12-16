import React from 'react';
import type { Booking, Branch, FacilityConfig } from '../types';

interface PrintableInvoiceA4Props {
  booking: Booking;
  facility: FacilityConfig;
  branches: Branch[];
}

export const PrintableInvoiceA4: React.FC<PrintableInvoiceA4Props> = ({
  booking,
  facility,
  branches,
}) => {
  const branch = branches.find((b) => b.id === booking.branchId) || branches[0];

  return (
    <div className="print-a4-container rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-6 space-y-5 shadow-sm">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-teal-600 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-14 h-14 rounded-2xl bg-teal-700 text-white font-black text-xl flex items-center justify-center">
            {facility.logoText || 'MP+'}
          </div>
          <div>
            <h2 className="text-xl font-black text-slate-900 dark:text-white">{facility.nameAr}</h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">{facility.nameEn}</p>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {branch?.nameAr} — {branch?.address || facility.address}
            </p>
          </div>
        </div>
        <div className="text-left text-xs space-y-1">
          <div className="font-black text-base text-teal-700 dark:text-teal-400">
            فاتورة حجز موحدة A4
          </div>
          <div>الرقم المرجعي: <strong dir="ltr">{booking.referenceCode}</strong></div>
          <div>تاريخ الإصدار: {new Date(booking.createdAt).toLocaleString('ar-EG')}</div>
          <div>هاتف المنشأة: {branch?.phone || facility.phone}</div>
        </div>
      </div>

      {/* Patient info */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3.5 text-xs">
        <div>
          <span className="text-slate-500 block">اسم المريض / العميل</span>
          <strong className="text-sm">{booking.patientName}</strong>
        </div>
        <div>
          <span className="text-slate-500 block">رقم الهاتف</span>
          <strong className="text-sm" dir="ltr">{booking.patientPhone}</strong>
        </div>
        <div>
          <span className="text-slate-500 block">الفرع</span>
          <strong>{branch?.nameAr || 'الفرع الرئيسي'}</strong>
        </div>
        <div>
          <span className="text-slate-500 block">حالة الطلب</span>
          <strong className="text-emerald-700 dark:text-emerald-400">
            {booking.status === 'confirmed'
              ? 'مؤكد'
              : booking.status === 'completed'
                ? 'مكتمل'
                : booking.status === 'cancelled'
                  ? 'ملغى'
                  : 'قيد المراجعة'}
          </strong>
        </div>
        {booking.petInfo && (
          <div className="col-span-full">
            <span className="text-slate-500">بيانات الحيوان الأليف: </span>
            <strong>{booking.petInfo}</strong>
          </div>
        )}
      </div>

      {/* Items Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-xs border-collapse">
          <thead>
            <tr className="bg-teal-700 text-white">
              <th className="p-2.5 text-right border border-teal-700">#</th>
              <th className="p-2.5 text-right border border-teal-700">الخدمة / الفحص</th>
              <th className="p-2.5 text-right border border-teal-700">الطبيب / الجهاز / الوحدة</th>
              <th className="p-2.5 text-right border border-teal-700">التاريخ</th>
              <th className="p-2.5 text-right border border-teal-700">التوقيت</th>
              <th className="p-2.5 text-left border border-teal-700">السعر (EGP)</th>
            </tr>
          </thead>
          <tbody>
            {booking.items.map((item, idx) => (
              <tr key={item.id} className="border-b border-slate-200 dark:border-slate-700">
                <td className="p-2.5 border border-slate-200 dark:border-slate-700">{idx + 1}</td>
                <td className="p-2.5 border border-slate-200 dark:border-slate-700 font-bold">
                  {item.serviceName}
                </td>
                <td className="p-2.5 border border-slate-200 dark:border-slate-700">
                  {item.resourceLabel}
                </td>
                <td className="p-2.5 border border-slate-200 dark:border-slate-700" dir="ltr">
                  {item.appointmentDate}
                </td>
                <td className="p-2.5 border border-slate-200 dark:border-slate-700" dir="ltr">
                  {item.startTime} - {item.endTime}
                </td>
                <td className="p-2.5 border border-slate-200 dark:border-slate-700 text-left font-bold">
                  {item.priceEgp.toLocaleString('en-US')} EGP
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Totals */}
      <div className="flex flex-wrap items-end justify-between gap-4 pt-2 border-t border-slate-200 dark:border-slate-700">
        <div className="text-xs text-slate-500 space-y-1">
          {booking.notes && <div>ملاحظات: {booking.notes}</div>}
          <div>ساعات العمل: {facility.workingHours}</div>
          <div>تم التأكيد بنظام منع تداخل المواعيد الموحد — ميديكال بلس برو</div>
        </div>
        <div className="min-w-[220px] space-y-1.5 text-sm">
          <div className="flex justify-between">
            <span className="text-slate-500">الإجمالي الفرعي:</span>
            <span>{booking.subtotalEgp.toLocaleString('en-US')} EGP</span>
          </div>
          {booking.discountEgp > 0 && (
            <div className="flex justify-between text-emerald-600">
              <span>الخصم:</span>
              <span>-{booking.discountEgp.toLocaleString('en-US')} EGP</span>
            </div>
          )}
          <div className="flex justify-between font-black text-base border-t border-slate-300 dark:border-slate-600 pt-1.5 text-teal-700 dark:text-teal-400">
            <span>الإجمالي المستحق:</span>
            <span>{booking.totalEgp.toLocaleString('en-US')} ج.م (EGP)</span>
          </div>
        </div>
      </div>
    </div>
  );
};
