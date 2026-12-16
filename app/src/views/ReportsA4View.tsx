import React, { useEffect, useState } from 'react';
import { Download, FileBarChart2, Printer, RefreshCw } from 'lucide-react';
import { PrintableInvoiceA4 } from '../components/PrintableInvoiceA4';
import { api } from '../services/api';
import type { Booking, BookingStatus, BootstrapData, ReportsSummary, UserAccount } from '../types';

interface ReportsA4ViewProps {
  data: BootstrapData;
  user: UserAccount | null;
}

const CAT_AR: Record<string, string> = {
  hospital: 'قسم المستشفى',
  clinic: 'الكشوفات والعيادات',
  lab: 'معمل التحاليل',
  radiology: 'الأشعة',
  dialysis: 'الغسيل الكلوي والرعاية',
  pharmacy: 'قسم الصيدلية',
  vet: 'العيادة البيطرية',
};

export const ReportsA4View: React.FC<ReportsA4ViewProps> = ({ data, user }) => {
  const [branchFilter, setBranchFilter] = useState('all');
  const [summary, setSummary] = useState<ReportsSummary | null>(null);
  const [selectedInvoice, setSelectedInvoice] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(false);

  const canManage = user && (user.role === 'owner' || user.role === 'admin' || user.role === 'staff');

  const loadReports = async () => {
    setLoading(true);
    try {
      if (canManage) {
        const res = await api.getReportsSummary(branchFilter);
        setSummary(res);
      } else if (user) {
        const bookings = await api.listBookings();
        const active = bookings.filter((b) => b.status !== 'cancelled');
        const byCat: Record<string, { count: number; revenueEgp: number }> = {};
        for (const b of active) {
          for (const it of b.items) {
            if (!byCat[it.category]) byCat[it.category] = { count: 0, revenueEgp: 0 };
            byCat[it.category].count += 1;
            byCat[it.category].revenueEgp += it.priceEgp;
          }
        }
        setSummary({
          totalBookings: bookings.length,
          confirmedCount: bookings.filter((b) => b.status === 'confirmed').length,
          completedCount: bookings.filter((b) => b.status === 'completed').length,
          pendingCount: bookings.filter((b) => b.status === 'pending').length,
          cancelledCount: bookings.filter((b) => b.status === 'cancelled').length,
          totalRevenueEgp: active.reduce((s, b) => s + b.totalEgp, 0),
          byCategory: byCat,
          bookings,
        });
      } else {
        setSummary(null);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReports();
  }, [branchFilter, user?.id]);

  const handleStatusChange = async (id: string, status: BookingStatus) => {
    await api.updateBookingStatus(id, status);
    await loadReports();
  };

  const exportCsv = () => {
    if (!summary) return;
    const rows = [
      ['Reference', 'Patient', 'Phone', 'Total EGP', 'Status', 'Created'],
      ...summary.bookings.map((b) => [
        b.referenceCode,
        b.patientName,
        b.patientPhone,
        String(b.totalEgp),
        b.status,
        b.createdAt,
      ]),
    ];
    const csv = '\uFEFF' + rows.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `medicalplus-statement-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!user) {
    return (
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 text-center space-y-2">
        <FileBarChart2 className="w-10 h-10 text-teal-600 mx-auto" />
        <h3 className="font-black text-base">التقارير وكشوفات الحسابات A4</h3>
        <p className="text-xs text-slate-500">
          يرجى تسجيل الدخول بحساب الإدارة أو الاستقبال لعرض كشوفات الحسابات والتقارير المالية، أو بحساب المريض لعرض فواتيرك.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="no-print rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-black flex items-center gap-2">
            <FileBarChart2 className="w-5 h-5 text-teal-600" />
            التقارير وكشوفات الحسابات والطباعة A4
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            ملخص الإيرادات بالجنيه المصري (EGP)، تفاصيل الأقسام، وطباعة كشف حساب A4 أو إعادة طباعة أي فاتورة.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {data.featureFlags.multi_branch && data.branches.length > 1 && (
            <select
              value={branchFilter}
              onChange={(e) => setBranchFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold"
            >
              <option value="all">كل الفروع</option>
              {data.branches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.nameAr}
                </option>
              ))}
            </select>
          )}
          <button
            type="button"
            onClick={loadReports}
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
            title="تحديث"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button
            type="button"
            onClick={exportCsv}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <Download className="w-4 h-4" />
            CSV
          </button>
          <button
            type="button"
            onClick={() => {
              setSelectedInvoice(null);
              setTimeout(() => window.print(), 50);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold"
          >
            <Printer className="w-4 h-4" />
            طباعة كشف الحساب A4
          </button>
        </div>
      </div>

      {selectedInvoice && (
        <div className="space-y-3">
          <div className="no-print flex items-center justify-between">
            <span className="text-xs font-bold text-teal-700 dark:text-teal-300">
              معاينة طباعة الفاتورة المرجعية: {selectedInvoice.referenceCode}
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="px-3 py-1.5 rounded-xl bg-teal-600 text-white text-xs font-bold inline-flex items-center gap-1"
              >
                <Printer className="w-3.5 h-3.5" /> طباعة الآن A4
              </button>
              <button
                type="button"
                onClick={() => setSelectedInvoice(null)}
                className="px-3 py-1.5 rounded-xl bg-slate-200 dark:bg-slate-800 text-xs font-bold"
              >
                إغلاق المعاينة
              </button>
            </div>
          </div>
          <PrintableInvoiceA4
            booking={selectedInvoice}
            facility={data.facility}
            branches={data.branches}
          />
        </div>
      )}

      {summary && !selectedInvoice && (
        <div className="print-a4-container space-y-6">
          {/* Print Header */}
          <div className="print-only border-b-2 border-teal-700 pb-3 mb-4">
            <h1 className="text-xl font-black">{data.facility.nameAr} — كشف حساب وتقرير حجوزات A4</h1>
            <p className="text-xs">تاريخ الطباعة: {new Date().toLocaleString('ar-EG')} • العملة: EGP</p>
          </div>

          {/* KPI Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
              <div className="text-xs text-slate-500">إجمالي الإيرادات (الفعّالة)</div>
              <div className="text-2xl font-black text-teal-700 dark:text-teal-300 mt-1">
                {summary.totalRevenueEgp.toLocaleString('en-US')} EGP
              </div>
            </div>
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
              <div className="text-xs text-slate-500">إجمالي الطلبات</div>
              <div className="text-2xl font-black mt-1">{summary.totalBookings}</div>
            </div>
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
              <div className="text-xs text-slate-500">مؤكدة / مكتملة</div>
              <div className="text-2xl font-black text-emerald-600 mt-1">
                {summary.confirmedCount + summary.completedCount}
              </div>
            </div>
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
              <div className="text-xs text-slate-500">قيد الانتظار / ملغاة</div>
              <div className="text-2xl font-black text-amber-600 mt-1">
                {summary.pendingCount} / {summary.cancelledCount}
              </div>
            </div>
          </div>

          {/* Breakdown by Category */}
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
            <h3 className="font-black text-sm mb-3">توزيع الإيرادات حسب القسم</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              {Object.entries(summary.byCategory).map(([cat, info]) => (
                <div key={cat} className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3 text-xs">
                  <div className="font-bold text-slate-700 dark:text-slate-300">{CAT_AR[cat] || cat}</div>
                  <div className="font-black text-teal-700 dark:text-teal-300 text-sm mt-1">
                    {info.revenueEgp.toLocaleString('en-US')} EGP
                  </div>
                  <div className="text-slate-500">{info.count} خدمة</div>
                </div>
              ))}
            </div>
          </div>

          {/* Bookings Ledger */}
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 overflow-x-auto">
            <h3 className="font-black text-sm mb-3">سجل الفواتير والحجوزات التفصيلي</h3>
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200">
                  <th className="p-2.5 text-right">المرجع</th>
                  <th className="p-2.5 text-right">المريض / العميل</th>
                  <th className="p-2.5 text-right">الهاتف</th>
                  <th className="p-2.5 text-right">الخدمات</th>
                  <th className="p-2.5 text-right">الإجمالي (EGP)</th>
                  <th className="p-2.5 text-right">الحالة</th>
                  <th className="p-2.5 text-left no-print">إجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {summary.bookings.map((b) => (
                  <tr key={b.id}>
                    <td className="p-2.5 font-bold" dir="ltr">
                      {b.referenceCode}
                    </td>
                    <td className="p-2.5 font-bold">{b.patientName}</td>
                    <td className="p-2.5" dir="ltr">
                      {b.patientPhone}
                    </td>
                    <td className="p-2.5">
                      {b.items.map((i) => `${i.serviceName} (${i.appointmentDate} ${i.startTime})`).join(' + ')}
                    </td>
                    <td className="p-2.5 font-black text-teal-700 dark:text-teal-300">
                      {b.totalEgp.toLocaleString('en-US')} EGP
                    </td>
                    <td className="p-2.5">
                      {canManage ? (
                        <select
                          value={b.status}
                          onChange={(e) => handleStatusChange(b.id, e.target.value as BookingStatus)}
                          className="no-print px-2 py-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold"
                        >
                          <option value="pending">قيد الانتظار</option>
                          <option value="confirmed">مؤكد</option>
                          <option value="completed">مكتمل</option>
                          <option value="cancelled">ملغى</option>
                        </select>
                      ) : (
                        <span className="font-bold">{b.status}</span>
                      )}
                      <span className="print-only">{b.status}</span>
                    </td>
                    <td className="p-2.5 text-left no-print">
                      <button
                        type="button"
                        onClick={() => setSelectedInvoice(b)}
                        className="px-2.5 py-1 rounded-lg bg-teal-50 dark:bg-teal-950 text-teal-700 dark:text-teal-300 font-bold hover:bg-teal-100"
                      >
                        فاتورة A4
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
