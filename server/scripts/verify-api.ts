import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { initDatabase } from '../src/db.js';
import { createUnifiedBooking, getAvailableSlots, BookingError } from '../src/bookingEngine.js';
import { getCairoFutureDate, getCairoToday } from '../src/time.js';
import { constantTimeEqual, getOwnerMasterPassword, hashPassword, verifyPassword } from '../src/security.js';
import { BUNDLE_PRESETS } from '../src/db.js';

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'medicalplus-verify-'));
const dbFile = path.join(tmpDir, 'test.db');

try {
  console.log('==> 1. Initializing SQLite DB & verifying seed data...');
  const db = initDatabase(dbFile);
  const fac = db.prepare('SELECT name_ar, currency FROM facility_config LIMIT 1').get() as {
    name_ar: string;
    currency: string;
  };
  assert.equal(fac.currency, 'EGP');
  assert.ok(fac.name_ar.includes('ميديكال بلس برو'));

  const specCount = (db.prepare('SELECT COUNT(*) as c FROM specialties').get() as { c: number }).c;
  assert.ok(specCount >= 16, `Expected >= 16 specialties, got ${specCount}`);

  console.log('==> 2. Verifying password hashing & Owner Master Password...');
  const hashed = hashPassword('Owner@MP2026!');
  assert.equal(verifyPassword('Owner@MP2026!', hashed), true);
  assert.equal(verifyPassword('WrongPass', hashed), false);
  assert.equal(constantTimeEqual('WrongMaster', getOwnerMasterPassword()), false);
  assert.equal(constantTimeEqual('MP-OWNER-MASTER-2026#', getOwnerMasterPassword()), true);

  console.log('==> 3. Verifying strict Anti-Overlap Engine & Past-Date blocking...');
  const targetDate = getCairoFutureDate(3);
  const today = getCairoToday();

  const b1 = createUnifiedBooking(db, {
    patientName: 'محمد علي إبراهيم',
    patientPhone: '01012345678',
    branchId: 'br-maadi',
    items: [
      {
        category: 'clinic',
        serviceId: 'doc-1',
        serviceName: 'كشف: أ.د. طارق عبد الرحمن',
        resourceKey: 'doctor:doc-1',
        resourceLabel: 'أ.د. طارق عبد الرحمن',
        branchId: 'br-maadi',
        appointmentDate: targetDate,
        startTime: '15:00',
        durationMinutes: 20,
        priceEgp: 450,
        visitType: 'consultation',
      },
      {
        category: 'radiology',
        serviceId: 'rad-ct-brain',
        serviceName: 'أشعة مقطعية على المخ',
        resourceKey: 'radiology_device:dev-ct-128',
        resourceLabel: 'جهاز المقطعية 128 مقطع',
        branchId: 'br-maadi',
        appointmentDate: targetDate,
        startTime: '15:30',
        durationMinutes: 20,
        priceEgp: 950,
      },
    ],
  });
  assert.equal(b1.booking.totalEgp, 1400);
  assert.ok(b1.booking.referenceCode.startsWith('MPP-'));

  // Overlapping doctor slot at 15:10 must fail with 409 OVERLAP_CONFLICT
  await assert.rejects(
    async () => {
      createUnifiedBooking(db, {
        patientName: 'عميل متعارض',
        patientPhone: '01112345678',
        branchId: 'br-maadi',
        items: [
          {
            category: 'clinic',
            serviceId: 'doc-1',
            serviceName: 'كشف متعارض',
            resourceKey: 'doctor:doc-1',
            resourceLabel: 'أ.د. طارق عبد الرحمن',
            branchId: 'br-maadi',
            appointmentDate: targetDate,
            startTime: '15:10',
            durationMinutes: 20,
            priceEgp: 450,
          },
        ],
      });
    },
    (err: unknown) => err instanceof BookingError && err.code === 'OVERLAP_CONFLICT' && err.status === 409
  );

  // Overlapping radiology device slot at 15:40 must fail with 409 OVERLAP_CONFLICT
  await assert.rejects(
    async () => {
      createUnifiedBooking(db, {
        patientName: 'عميل أشعة متعارض',
        patientPhone: '01212345678',
        branchId: 'br-maadi',
        items: [
          {
            category: 'radiology',
            serviceId: 'rad-ct-chest',
            serviceName: 'أشعة مقطعية صدر',
            resourceKey: 'radiology_device:dev-ct-128',
            resourceLabel: 'جهاز المقطعية 128 مقطع',
            branchId: 'br-maadi',
            appointmentDate: targetDate,
            startTime: '15:40',
            durationMinutes: 20,
            priceEgp: 1150,
          },
        ],
      });
    },
    (err: unknown) => err instanceof BookingError && err.code === 'OVERLAP_CONFLICT' && err.status === 409
  );

  // Past time must fail with 400 PAST_TIME
  await assert.rejects(
    async () => {
      createUnifiedBooking(db, {
        patientName: 'عميل وقت قديم',
        patientPhone: '01512345678',
        branchId: 'br-maadi',
        items: [
          {
            category: 'clinic',
            serviceId: 'doc-1',
            serviceName: 'كشف قديم',
            resourceKey: 'doctor:doc-1',
            resourceLabel: 'أ.د. طارق عبد الرحمن',
            branchId: 'br-maadi',
            appointmentDate: '2020-01-01',
            startTime: '10:00',
            durationMinutes: 20,
            priceEgp: 450,
          },
        ],
      });
    },
    (err: unknown) => err instanceof BookingError && err.code === 'PAST_TIME' && err.status === 400
  );

  // Non-overlapping adjacent slot 15:20 must succeed
  const b2 = createUnifiedBooking(db, {
    patientName: 'سارة علي حسن',
    patientPhone: '01512345678',
    branchId: 'br-maadi',
    items: [
      {
        category: 'clinic',
        serviceId: 'doc-1',
        serviceName: 'استشارة: أ.د. طارق عبد الرحمن',
        resourceKey: 'doctor:doc-1',
        resourceLabel: 'أ.د. طارق عبد الرحمن',
        branchId: 'br-maadi',
        appointmentDate: targetDate,
        startTime: '15:20',
        durationMinutes: 20,
        priceEgp: 150,
        visitType: 'followup',
      },
    ],
  });
  assert.equal(b2.booking.totalEgp, 150);

  // Slot query shows 15:00 & 15:20 booked, 15:40 available
  const slots = getAvailableSlots(db, {
    resourceKey: 'doctor:doc-1',
    date: targetDate,
    durationMinutes: 20,
    openTime: '15:00',
    closeTime: '16:20',
  });
  assert.equal(slots.find((s) => s.time === '15:00')?.available, false);
  assert.equal(slots.find((s) => s.time === '15:20')?.available, false);
  assert.equal(slots.find((s) => s.time === '15:40')?.available, true);

  console.log('==> 4. Verifying Granular Feature Lock blocks locked module bookings (403 MODULE_LOCKED)...');
  db.prepare("UPDATE feature_flags SET enabled = 0 WHERE feature_key = 'medical_lab'").run();
  await assert.rejects(
    async () => {
      createUnifiedBooking(db, {
        patientName: 'حجز معمل مقفول',
        patientPhone: '01099887766',
        branchId: 'br-maadi',
        items: [
          {
            category: 'lab',
            serviceId: 'lab-cbc',
            serviceName: 'صورة دم كاملة',
            resourceKey: 'lab_station:br-maadi',
            resourceLabel: 'المعمل',
            branchId: 'br-maadi',
            appointmentDate: targetDate,
            startTime: '11:00',
            durationMinutes: 15,
            priceEgp: 180,
          },
        ],
      });
    },
    (err: unknown) => err instanceof BookingError && err.code === 'MODULE_LOCKED' && err.status === 403
  );

  // Restore full hospital preset
  for (const [k, v] of Object.entries(BUNDLE_PRESETS.full_hospital.flags)) {
    db.prepare('UPDATE feature_flags SET enabled = ? WHERE feature_key = ?').run(v ? 1 : 0, k);
  }

  // Verify Egyptian phone validation
  await assert.rejects(
    async () => {
      createUnifiedBooking(db, {
        patientName: 'رقم خاطئ',
        patientPhone: '022334455',
        branchId: 'br-maadi',
        items: [
          {
            category: 'lab',
            serviceId: 'lab-cbc',
            serviceName: 'صورة دم',
            resourceKey: 'lab_station:br-maadi',
            resourceLabel: 'المعمل',
            branchId: 'br-maadi',
            appointmentDate: today > '2026-01-01' ? targetDate : targetDate,
            startTime: '11:00',
            durationMinutes: 15,
            priceEgp: 180,
          },
        ],
      });
    },
    (err: unknown) => err instanceof BookingError && err.code === 'INVALID_EGYPT_PHONE' && err.status === 400
  );

  console.log('ALL BACKEND VERIFICATION CHECKS PASSED!');
  db.close();
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}
