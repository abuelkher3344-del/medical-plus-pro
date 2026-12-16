const CAIRO_TZ = 'Africa/Cairo';

export function getCairoDateParts(date = new Date()): {
  dateStr: string;
  minutesSinceMidnight: number;
} {
  const fmt = new Intl.DateTimeFormat('en-CA', {
    timeZone: CAIRO_TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  const parts = fmt.formatToParts(date);
  const map: Record<string, string> = {};
  for (const p of parts) {
    map[p.type] = p.value;
  }
  const hour = Number(map.hour === '24' ? '0' : map.hour);
  const minute = Number(map.minute);
  return {
    dateStr: `${map.year}-${map.month}-${map.day}`,
    minutesSinceMidnight: hour * 60 + minute,
  };
}

export function getCairoToday(): string {
  return getCairoDateParts().dateStr;
}

export function getCairoFutureDate(daysAhead: number): string {
  const future = new Date(Date.now() + daysAhead * 86400 * 1000);
  return getCairoDateParts(future).dateStr;
}

export function parseTimeToMinutes(timeStr: string): number {
  const m = /^(\d{2}):(\d{2})$/.exec(timeStr.trim());
  if (!m) return -1;
  const h = Number(m[1]);
  const min = Number(m[2]);
  if (h < 0 || h > 23 || min < 0 || min > 59) return -1;
  return h * 60 + min;
}

export function formatMinutesToTime(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function isValidDateStr(dateStr: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(dateStr.trim());
}

export function isPastDateTime(dateStr: string, timeStr: string): boolean {
  const { dateStr: today, minutesSinceMidnight: nowMin } = getCairoDateParts();
  if (dateStr < today) return true;
  if (dateStr > today) return false;
  const targetMin = parseTimeToMinutes(timeStr);
  if (targetMin < 0) return true;
  return targetMin <= nowMin;
}

export function generateTimeSlots(
  openTime: string,
  closeTime: string,
  durationMinutes: number
): string[] {
  const start = parseTimeToMinutes(openTime);
  const end = parseTimeToMinutes(closeTime);
  if (start < 0 || end <= start || durationMinutes <= 0) return [];
  const slots: string[] = [];
  for (let cur = start; cur + durationMinutes <= end; cur += durationMinutes) {
    slots.push(formatMinutesToTime(cur));
  }
  return slots;
}

export function getArabicDayName(dateStr: string): string {
  if (!isValidDateStr(dateStr)) return '';
  const dt = new Date(`${dateStr}T12:00:00Z`);
  return new Intl.DateTimeFormat('ar-EG', {
    timeZone: CAIRO_TZ,
    weekday: 'long',
  }).format(dt);
}

export function formatArabicTime12h(timeStr: string): string {
  const min = parseTimeToMinutes(timeStr);
  if (min < 0) return timeStr;
  const h24 = Math.floor(min / 60);
  const mm = String(min % 60).padStart(2, '0');
  const period = h24 >= 12 ? 'م' : 'ص';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${String(h12).padStart(2, '0')}:${mm} ${period} (${timeStr})`;
}
