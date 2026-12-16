import crypto from 'node:crypto';
import type { DatabaseSync } from 'node:sqlite';
import { getFeatureFlagsMap } from './db.js';
import { normalizeEgyptPhone } from './security.js';
import {
  formatMinutesToTime,
  generateTimeSlots,
  getCairoDateParts,
  isPastDateTime,
  isValidDateStr,
  parseTimeToMinutes,
} from './time.js';
import type {
  Booking,
  BookingItem,
  BookingItemInput,
  FeatureKey,
  ServiceCategoryType,
} from './types.js';

export interface SlotInfo {
  time: string;
  endTime: string;
  available: boolean;
  reason?: 'booked' | 'past';
}

const CATEGORY_FEATURE_MAP: Record<ServiceCategoryType, FeatureKey> = {
  clinic: 'clinics_consultations',
  lab: 'medical_lab',
  radiology: 'radiology_imaging',
  dialysis: 'dialysis_specialized',
  vet: 'veterinary_clinic',
};

export function getAvailableSlots(
  db: DatabaseSync,
  params: {
    resourceKey: string;
    date: string;
    durationMinutes: number;
    openTime?: string;
    closeTime?: string;
  }
): SlotInfo[] {
  if (!isValidDateStr(params.date)) return [];
  const duration = Math.max(10, Math.min(360, params.durationMinutes || 20));
  const open = params.openTime || '09:00';
  const close = params.closeTime || '22:00';
  const rawSlots = generateTimeSlots(open, close, duration);

  const bookedRows = db
    .prepare(
      `SELECT bi.start_minutes, bi.end_minutes
       FROM booking_items bi
       JOIN bookings b ON b.id = bi.booking_id
       WHERE bi.resource_key = ?
         AND bi.appointment_date = ?
         AND b.status != 'cancelled'`
    )
    .all(params.resourceKey, params.date) as Array<{
    start_minutes: number;
    end_minutes: number;
  }>;

  const { dateStr: today, minutesSinceMidnight: nowMin } = getCairoDateParts();

  return rawSlots.map((time) => {
    const startMin = parseTimeToMinutes(time);
    const endMin = startMin + duration;
    const endTime = formatMinutesToTime(endMin);

    if (params.date < today || (params.date === today && startMin <= nowMin)) {
      return { time, endTime, available: false, reason: 'past' };
    }

    const overlaps = bookedRows.some(
      (row) => row.start_minutes < endMin && row.end_minutes > startMin
    );
    if (overlaps) {
      return { time, endTime, available: false, reason: 'booked' };
    }

    return { time, endTime, available: true };
  });
}

export class BookingError extends Error {
  status: number;
  code: string;
  details?: unknown;
  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export interface CreateBookingPayload {
  userId?: string | null;
  patientName: string;
  patientPhone: string;
  petInfo?: string;
  branchId: string;
  discountEgp?: number;
  notes?: string;
  items: BookingItemInput[];
}

export function createUnifiedBooking(
  db: DatabaseSync,
  payload: CreateBookingPayload
): { booking: Booking; whatsappUrl: string } {
  const patientName = (payload.patientName || '').trim();
  if (patientName.length < 2) {
    throw new BookingError(400, 'INVALID_PATIENT_NAME', 'يرجى إدخال اسم المريض أو العميل بشكل صحيح.');
  }

  const phoneCheck = normalizeEgyptPhone(payload.patientPhone || '');
  if (!phoneCheck.valid) {
    throw new BookingError(
      400,
      'INVALID_EGYPT_PHONE',
      'يرجى إدخال رقم هاتف مصري صحيح يبدأ بـ 010 أو 011 أو 012 أو 015 (11 رقماً).'
    );
  }

  if (!Array.isArray(payload.items) || payload.items.length === 0) {
    throw new BookingError(400, 'EMPTY_CART', 'سلة الخدمات فارغة. يرجى إضافة خدمة واحدة على الأقل.');
  }

  const flags = getFeatureFlagsMap(db);
  for (const item of payload.items) {
    const requiredFlag = CATEGORY_FEATURE_MAP[item.category];
    if (!requiredFlag || !flags[requiredFlag]) {
      throw new BookingError(
        403,
        'MODULE_LOCKED',
        `القسم المطلوب (${item.serviceName}) مقفول حالياً من قِبل المالك.`,
        { feature: requiredFlag }
      );
    }
  }

  // Validate item time formats, past dates, and intra-cart overlaps before transaction
  const normalizedItems: Array<
    BookingItemInput & { startMinutes: number; endMinutes: number; endTime: string }
  > = [];

  for (const item of payload.items) {
    if (!isValidDateStr(item.appointmentDate)) {
      throw new BookingError(400, 'INVALID_DATE', `تاريخ غير صالح للخدمة: ${item.serviceName}`);
    }
    const startMin = parseTimeToMinutes(item.startTime);
    if (startMin < 0) {
      throw new BookingError(400, 'INVALID_TIME', `وقت غير صالح للخدمة: ${item.serviceName}`);
    }
    if (isPastDateTime(item.appointmentDate, item.startTime)) {
      throw new BookingError(
        400,
        'PAST_TIME',
        `لا يمكن الحجز في موعد قديم أو منقضٍ (${item.appointmentDate} ${item.startTime}) للخدمة: ${item.serviceName}`
      );
    }
    const dur = Math.max(10, Math.min(360, Number(item.durationMinutes) || 20));
    const endMin = startMin + dur;
    const endTime = formatMinutesToTime(endMin);

    const intraConflict = normalizedItems.find(
      (other) =>
        other.resourceKey === item.resourceKey &&
        other.appointmentDate === item.appointmentDate &&
        other.startMinutes < endMin &&
        other.endMinutes > startMin
    );
    if (intraConflict) {
      throw new BookingError(
        409,
        'OVERLAP_CONFLICT',
        `يوجد تعارض زمني داخل نفس السلة على (${item.resourceLabel}) في ${item.appointmentDate} الساعة ${item.startTime}.`
      );
    }

    normalizedItems.push({
      ...item,
      durationMinutes: dur,
      startMinutes: startMin,
      endMinutes: endMin,
      endTime,
    });
  }

  const nowIso = new Date().toISOString();
  const bookingId = `bk-${crypto.randomUUID().slice(0, 8)}`;
  const datePart = getCairoDateParts().dateStr.replace(/-/g, '');
  const randomDigits = String(Math.floor(1000 + Math.random() * 9000));
  const referenceCode = `MPP-${datePart}-${randomDigits}`;

  const subtotal = normalizedItems.reduce((sum, i) => sum + Number(i.priceEgp || 0), 0);
  const discount = Math.max(0, Math.min(subtotal, Number(payload.discountEgp || 0)));
  const total = Math.max(0, subtotal - discount);

  db.exec('BEGIN IMMEDIATE;');
  try {
    const checkStmt = db.prepare(`
      SELECT bi.service_name, bi.start_time, bi.end_time
      FROM booking_items bi
      JOIN bookings b ON b.id = bi.booking_id
      WHERE bi.resource_key = ?
        AND bi.appointment_date = ?
        AND b.status != 'cancelled'
        AND bi.start_minutes < ?
        AND bi.end_minutes > ?
      LIMIT 1
    `);

    for (const item of normalizedItems) {
      const conflict = checkStmt.get(
        item.resourceKey,
        item.appointmentDate,
        item.endMinutes,
        item.startMinutes
      ) as { service_name: string; start_time: string; end_time: string } | undefined;

      if (conflict) {
        throw new BookingError(
          409,
          'OVERLAP_CONFLICT',
          `الموعد محجوز بالفعل (تعارض زمني) على ${item.resourceLabel} بتاريخ ${item.appointmentDate} بين ${conflict.start_time} و ${conflict.end_time}. يرجى اختيار توقيت آخر.`
        );
      }
    }

    db.prepare(`
      INSERT INTO bookings (
        id, reference_code, user_id, patient_name, patient_phone, pet_info,
        branch_id, subtotal_egp, discount_egp, total_egp, status, notes, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'confirmed', ?, ?)
    `).run(
      bookingId,
      referenceCode,
      payload.userId || null,
      patientName,
      phoneCheck.local,
      (payload.petInfo || '').trim(),
      payload.branchId || 'br-maadi',
      subtotal,
      discount,
      total,
      (payload.notes || '').trim(),
      nowIso
    );

    const insertItem = db.prepare(`
      INSERT INTO booking_items (
        id, booking_id, category, service_id, service_name, resource_key, resource_label,
        branch_id, appointment_date, start_time, end_time, start_minutes, end_minutes,
        duration_minutes, price_egp, visit_type, notes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const savedItems: BookingItem[] = [];
    for (const item of normalizedItems) {
      const itemId = `bki-${crypto.randomUUID().slice(0, 8)}`;
      insertItem.run(
        itemId,
        bookingId,
        item.category,
        item.serviceId,
        item.serviceName,
        item.resourceKey,
        item.resourceLabel,
        item.branchId || payload.branchId || 'br-maadi',
        item.appointmentDate,
        item.startTime,
        item.endTime,
        item.startMinutes,
        item.endMinutes,
        item.durationMinutes,
        Number(item.priceEgp || 0),
        item.visitType || 'procedure',
        item.notes || ''
      );
      savedItems.push({
        ...item,
        id: itemId,
        bookingId,
      });
    }

    db.exec('COMMIT;');

    const facilityRow = db
      .prepare('SELECT name_ar, whatsapp FROM facility_config LIMIT 1')
      .get() as { name_ar: string; whatsapp: string } | undefined;
    const facWhatsapp = normalizeEgyptPhone(facilityRow?.whatsapp || '01022334455').whatsapp;

    const booking: Booking = {
      id: bookingId,
      referenceCode,
      userId: payload.userId || null,
      patientName,
      patientPhone: phoneCheck.local,
      petInfo: (payload.petInfo || '').trim(),
      branchId: payload.branchId || 'br-maadi',
      subtotalEgp: subtotal,
      discountEgp: discount,
      totalEgp: total,
      status: 'confirmed',
      notes: (payload.notes || '').trim(),
      createdAt: nowIso,
      items: savedItems,
    };

    const itemsSummary = savedItems
      .map(
        (i, idx) =>
          `${idx + 1}. ${i.serviceName} (${i.appointmentDate} - ${i.startTime}) = ${i.priceEgp} EGP`
      )
      .join('\n');
    const waMsg = encodeURIComponent(
      `حجز مؤكد - ${facilityRow?.name_ar || 'ميديكال بلس برو'}\nالرقم المرجعي: ${referenceCode}\nالاسم: ${patientName}\nالهاتف: ${phoneCheck.local}\n${itemsSummary}\nالإجمالي: ${total} ج.م (EGP)`
    );

    return {
      booking,
      whatsappUrl: `https://wa.me/${facWhatsapp}?text=${waMsg}`,
    };
  } catch (err) {
    try {
      db.exec('ROLLBACK;');
    } catch {
      // ignore rollback failure if already closed
    }
    throw err;
  }
}

export function listBookingsWithItems(
  db: DatabaseSync,
  options?: { userId?: string; status?: string; branchId?: string }
): Booking[] {
  const conditions: string[] = [];
  const params: Array<string> = [];

  if (options?.userId) {
    conditions.push('user_id = ?');
    params.push(options.userId);
  }
  if (options?.status && options.status !== 'all') {
    conditions.push('status = ?');
    params.push(options.status);
  }
  if (options?.branchId && options.branchId !== 'all') {
    conditions.push('branch_id = ?');
    params.push(options.branchId);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const bookingRows = db
    .prepare(`SELECT * FROM bookings ${whereClause} ORDER BY created_at DESC`)
    .all(...params) as Array<Record<string, unknown>>;

  const itemStmt = db.prepare('SELECT * FROM booking_items WHERE booking_id = ? ORDER BY appointment_date, start_time');

  return bookingRows.map((b) => {
    const itemRows = itemStmt.all(String(b.id)) as Array<Record<string, unknown>>;
    return {
      id: String(b.id),
      referenceCode: String(b.reference_code),
      userId: b.user_id ? String(b.user_id) : null,
      patientName: String(b.patient_name),
      patientPhone: String(b.patient_phone),
      petInfo: String(b.pet_info || ''),
      branchId: String(b.branch_id),
      subtotalEgp: Number(b.subtotal_egp),
      discountEgp: Number(b.discount_egp),
      totalEgp: Number(b.total_egp),
      status: b.status as Booking['status'],
      notes: String(b.notes || ''),
      createdAt: String(b.created_at),
      items: itemRows.map((i) => ({
        id: String(i.id),
        bookingId: String(i.booking_id),
        category: i.category as BookingItem['category'],
        serviceId: String(i.service_id),
        serviceName: String(i.service_name),
        resourceKey: String(i.resource_key),
        resourceLabel: String(i.resource_label),
        branchId: String(i.branch_id),
        appointmentDate: String(i.appointment_date),
        startTime: String(i.start_time),
        endTime: String(i.end_time),
        startMinutes: Number(i.start_minutes),
        endMinutes: Number(i.end_minutes),
        durationMinutes: Number(i.duration_minutes),
        priceEgp: Number(i.price_egp),
        visitType: i.visit_type as BookingItem['visitType'],
        notes: String(i.notes || ''),
      })),
    };
  });
}
