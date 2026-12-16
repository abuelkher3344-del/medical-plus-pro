import React, { useEffect, useState } from 'react';
import { Calendar, Clock, RefreshCw } from 'lucide-react';
import { api } from '../services/api';
import {
  formatArabicTime12h,
  getArabicDayName,
  getCairoFutureDateStr,
} from '../services/seedData';
import type { SlotInfo } from '../types';

interface SlotPickerProps {
  resourceKey: string;
  durationMinutes: number;
  openTime?: string;
  closeTime?: string;
  selectedDate: string;
  selectedTime: string;
  onChangeDate: (d: string) => void;
  onChangeTime: (t: string) => void;
  refreshTrigger?: number;
}

export const SlotPicker: React.FC<SlotPickerProps> = ({
  resourceKey,
  durationMinutes,
  openTime = '09:00',
  closeTime = '22:00',
  selectedDate,
  selectedTime,
  onChangeDate,
  onChangeTime,
  refreshTrigger = 0,
}) => {
  const [slots, setSlots] = useState<SlotInfo[]>([]);
  const [loading, setLoading] = useState(false);

  const today = getCairoFutureDateStr(0);
  const arabicDay = getArabicDayName(selectedDate);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .getSlots({ resourceKey, date: selectedDate, durationMinutes, openTime, closeTime })
      .then((list) => {
        if (!active) return;
        setSlots(list);
        if (selectedTime && !list.some((s) => s.time === selectedTime && s.available)) {
          const firstOpen = list.find((s) => s.available);
          if (firstOpen) onChangeTime(firstOpen.time);
          else onChangeTime('');
        } else if (!selectedTime) {
          const firstOpen = list.find((s) => s.available);
          if (firstOpen) onChangeTime(firstOpen.time);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [resourceKey, selectedDate, durationMinutes, openTime, closeTime, refreshTrigger]);

  return (
    <div className="space-y-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/50 p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
          <Calendar className="w-4 h-4 text-teal-600" />
          <span>
            اليوم والتاريخ (القاهرة):{' '}
            <strong className="text-teal-700 dark:text-teal-300">{arabicDay}</strong>
          </span>
        </label>
        <input
          type="date"
          min={today}
          value={selectedDate}
          onChange={(e) => onChangeDate(e.target.value)}
          className="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-xs font-bold"
        />
      </div>

      <div>
        <div className="flex items-center justify-between text-xs font-bold text-slate-600 dark:text-slate-400 mb-2">
          <span className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-teal-600" />
            <span>
              الساعات المتاحة ليوم {arabicDay} ({selectedDate}) • المدة {durationMinutes} دقيقة (منع التداخل الصارم)
            </span>
          </span>
          {loading && <RefreshCw className="w-3.5 h-3.5 animate-spin text-teal-600" />}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-1.5 max-h-48 overflow-y-auto p-0.5">
          {slots.map((slot) => {
            const isSelected = selectedTime === slot.time && slot.available;
            const label12 = formatArabicTime12h(slot.time);
            return (
              <button
                key={slot.time}
                type="button"
                disabled={!slot.available}
                onClick={() => onChangeTime(slot.time)}
                title={
                  slot.available
                    ? `متاح: ${label12} (${slot.time} - ${slot.endTime})`
                    : slot.reason === 'booked'
                      ? 'محجوز مسبقاً في نفس اليوم والساعة (ممنوع التداخل)'
                      : 'وقت منقضٍ'
                }
                className={`px-2 py-1.5 rounded-lg text-[11px] font-bold border transition flex items-center justify-between gap-1 ${
                  isSelected
                    ? 'bg-teal-600 text-white border-teal-600 shadow-sm'
                    : slot.available
                      ? 'bg-white dark:bg-slate-900 border-emerald-300 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/40'
                      : slot.reason === 'booked'
                        ? 'bg-rose-50 dark:bg-rose-950/30 border-rose-200 dark:border-rose-900 text-rose-500 line-through cursor-not-allowed'
                        : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-400 cursor-not-allowed'
                }`}
              >
                <span>{label12}</span>
                <span className="text-[10px] opacity-75" dir="ltr">
                  {slot.reason === 'booked' ? 'محجوز' : slot.time}
                </span>
              </button>
            );
          })}
          {!loading && slots.length === 0 && (
            <div className="col-span-full text-center text-xs text-slate-500 py-3">
              لا توجد فترات متاحة لهذا اليوم.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
