import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  ALL_FEATURE_KEYS,
  BUNDLE_PRESETS,
  initDatabase,
  restoreAllDemoData,
  wipeAllDemoData,
} from '../src/db.js';
import { BookingError, createUnifiedBooking, getAvailableSlots } from '../src/bookingEngine.js';
import { getCairoFutureDate } from '../src/time.js';
import {
  constantTimeEqual,
  getOwnerMasterPassword,
  hashPassword,
  normalizeNationalId,
  verifyPassword,
} from '../src/security.js';

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'medicalplus-verify-v11-'));
const dbFile = path.join(tmpDir, 'test.db');

try {
  console.log('==> 1. Initializing SQLite DB v1.1.0 & verifying all 15 flags & new divisions...');
  const db = initDatabase(dbFile);
  assert.equal(ALL_FEATURE_KEYS.length, 15);
  assert.ok((db.prepare('SELECT COUNT(*) as c FROM hospital_services').get() as { c: number }).c >= 6);
  assert.ok((db.prepare('SELECT COUNT(*) as c FROM pharmacy_items').get() as { c: number }).c >= 8);
  assert.ok((db.prepare('SELECT COUNT(*) as c FROM staff_members').get() as { c: number }).c >= 12);
  assert.ok((db.prepare('SELECT COUNT(*) as c FROM security_gate_logs').get() as { c: number }).c >= 4);

  console.log('==> 2. Verifying password hashing, Owner Master Password & 14-digit National ID...');
  const hashed = hashPassword('Owner@MP2026!');
  assert.equal(verifyPassword('Owner@MP2026!', hashed), true);
  assert.equal(constantTimeEqual('MP-OWNER-MASTER-2026#', getOwnerMasterPassword()), true);
  assert.equal(normalizeNationalId('29501010101234').valid, true);
  assert.equal(normalizeNationalId('12345').valid, false);

  console.log('==> 3. Verifying Exact Day+Date+Hour (14:00 / 02:00 PM) strict anti-overlap...');
  const targetDate = getCairoFutureDate(3);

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
        startTime: '14:00',
        durationMinutes: 20,
        priceEgp: 450,
        visitType: 'consultation',
      },
      {
        category: 'hospital',
        serviceId: 'hosp-er-1',
        serviceName: 'استقبال طوارئ وملاحظة',
        resourceKey: 'hospital_unit:hosp-er-bay1',
        resourceLabel: 'وحدة الطوارئ السريعة',
        branchId: 'br-maadi',
        appointmentDate: targetDate,
        startTime: '15:00',
        durationMinutes: 60,
        priceEgp: 650,
      },
    ],
  });
  assert.equal(b1.booking.totalEgp, 1100);

  // Exact same day + date + 14:00 must throw 409 OVERLAP_CONFLICT
  await assert.rejects(
    async () => {
      createUnifiedBooking(db, {
        patientName: 'حجز متعارض نفس الساعة 2:00 م',
        patientPhone: '01112345678',
        branchId: 'br-maadi',
        items: [
          {
            category: 'clinic',
            serviceId: 'doc-1',
            serviceName: 'كشف متعارض 2:00 م',
            resourceKey: 'doctor:doc-1',
            resourceLabel: 'أ.د. طارق عبد الرحمن',
            branchId: 'br-maadi',
            appointmentDate: targetDate,
            startTime: '14:00',
            durationMinutes: 20,
            priceEgp: 450,
          },
        ],
      });
    },
    (err: unknown) => err instanceof BookingError && err.code === 'OVERLAP_CONFLICT' && err.status === 409
  );

  // Overlapping hospital unit at 15:30 must fail with 409
  await assert.rejects(
    async () => {
      createUnifiedBooking(db, {
        patientName: 'حجز طوارئ متعارض',
        patientPhone: '01212345678',
        branchId: 'br-maadi',
        items: [
          {
            category: 'hospital',
            serviceId: 'hosp-er-1',
            serviceName: 'استقبال طوارئ',
            resourceKey: 'hospital_unit:hosp-er-bay1',
            resourceLabel: 'وحدة الطوارئ السريعة',
            branchId: 'br-maadi',
            appointmentDate: targetDate,
            startTime: '15:30',
            durationMinutes: 60,
            priceEgp: 650,
          },
        ],
      });
    },
    (err: unknown) => err instanceof BookingError && err.code === 'OVERLAP_CONFLICT' && err.status === 409
  );

  const slots = getAvailableSlots(db, {
    resourceKey: 'doctor:doc-1',
    date: targetDate,
    durationMinutes: 20,
    openTime: '14:00',
    closeTime: '15:00',
  });
  assert.equal(slots.find((s) => s.time === '14:00')?.available, false);
  assert.equal(slots.find((s) => s.time === '14:20')?.available, true);

  console.log('==> 4. Verifying Hard Master Feature Gate (vet_only blocks human; human_only blocks vet)...');
  for (const [k, v] of Object.entries(BUNDLE_PRESETS.vet_only.flags)) {
    db.prepare('UPDATE feature_flags SET enabled = ? WHERE feature_key = ?').run(v ? 1 : 0, k);
  }
  await assert.rejects(
    async () => {
      createUnifiedBooking(db, {
        patientName: 'حجز بشري أثناء وضع البيطري فقط',
        patientPhone: '01099887766',
        branchId: 'br-maadi',
        items: [
          {
            category: 'clinic',
            serviceId: 'doc-1',
            serviceName: 'كشف بشري',
            resourceKey: 'doctor:doc-1',
            resourceLabel: 'د. طارق',
            branchId: 'br-maadi',
            appointmentDate: targetDate,
            startTime: '11:00',
            durationMinutes: 20,
            priceEgp: 450,
          },
        ],
      });
    },
    (err: unknown) => err instanceof BookingError && err.code === 'MODULE_LOCKED' && err.status === 403
  );

  // Vet booking succeeds in vet_only mode
  const vetRes = createUnifiedBooking(db, {
    patientName: 'عميل بيطري',
    patientPhone: '01099887766',
    branchId: 'br-maadi',
    items: [
      {
        category: 'vet',
        serviceId: 'vet-check',
        serviceName: 'كشف بيطري',
        resourceKey: 'vet_room:vet-room-1',
        resourceLabel: 'عيادة الكشف البيطري 1',
        branchId: 'br-maadi',
        appointmentDate: targetDate,
        startTime: '12:00',
        durationMinutes: 30,
        priceEgp: 280,
      },
    ],
  });
  assert.equal(vetRes.booking.totalEgp, 280);

  // Switch to human_only: vet booking must return 403 MODULE_LOCKED
  for (const [k, v] of Object.entries(BUNDLE_PRESETS.human_only.flags)) {
    db.prepare('UPDATE feature_flags SET enabled = ? WHERE feature_key = ?').run(v ? 1 : 0, k);
  }
  await assert.rejects(
    async () => {
      createUnifiedBooking(db, {
        patientName: 'عميل بيطري أثناء وضع البشري فقط',
        patientPhone: '01099887766',
        branchId: 'br-maadi',
        items: [
          {
            category: 'vet',
            serviceId: 'vet-check',
            serviceName: 'كشف بيطري',
            resourceKey: 'vet_room:vet-room-1',
            resourceLabel: 'عيادة الكشف البيطري 1',
            branchId: 'br-maadi',
            appointmentDate: targetDate,
            startTime: '13:00',
            durationMinutes: 30,
            priceEgp: 280,
          },
        ],
      });
    },
    (err: unknown) => err instanceof BookingError && err.code === 'MODULE_LOCKED' && err.status === 403
  );

  console.log('==> 5. Verifying Wipe All Demo Data & Restore Demo Data...');
  wipeAllDemoData(db);
  assert.equal((db.prepare('SELECT COUNT(*) as c FROM doctors').get() as { c: number }).c, 0);
  assert.equal((db.prepare('SELECT COUNT(*) as c FROM staff_members').get() as { c: number }).c, 0);
  assert.equal((db.prepare('SELECT COUNT(*) as c FROM bookings').get() as { c: number }).c, 0);
  assert.equal((db.prepare('SELECT COUNT(*) as c FROM pharmacy_items').get() as { c: number }).c, 0);
  // Owner & Admin preserved!
  const remainingUsers = (db.prepare('SELECT COUNT(*) as c FROM users').get() as { c: number }).c;
  assert.equal(remainingUsers, 2);

  restoreAllDemoData(db);
  assert.ok((db.prepare('SELECT COUNT(*) as c FROM doctors').get() as { c: number }).c >= 14);
  assert.ok((db.prepare('SELECT COUNT(*) as c FROM staff_members').get() as { c: number }).c >= 12);

  console.log('ALL STRICT UPGRADE BACKEND TESTS PASSED!');
  db.close();
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}
