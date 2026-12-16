import crypto from 'node:crypto';
import type { Request, Response, NextFunction } from 'express';
import type { DatabaseSync } from 'node:sqlite';
import type { FeatureKey, UserRole } from './types.js';

const getJwtSecret = () => process.env.JWT_SECRET || 'medicalplus-dev-fallback-secret-change-me';
export const getOwnerMasterPassword = () =>
  process.env.OWNER_MASTER_PASSWORD || 'MP-OWNER-MASTER-2026#';

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, keyHex] = stored.split(':');
  if (!salt || !keyHex) return false;
  const keyBuf = Buffer.from(keyHex, 'hex');
  const derived = crypto.scryptSync(password, salt, 64);
  if (keyBuf.length !== derived.length) return false;
  return crypto.timingSafeEqual(keyBuf, derived);
}

export function constantTimeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export interface TokenPayload {
  sub: string;
  role: UserRole;
  email: string;
  fullName: string;
  ownerUnlocked?: boolean;
  exp: number;
}

export function signToken(payload: Omit<TokenPayload, 'exp'>, ttlSeconds = 60 * 60 * 24 * 7): string {
  const fullPayload: TokenPayload = {
    ...payload,
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
  };
  const data = Buffer.from(JSON.stringify(fullPayload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', getJwtSecret()).update(data).digest('base64url');
  return `${data}.${sig}`;
}

export function verifyToken(token: string): TokenPayload | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 2) return null;
    const [data, sig] = parts;
    const expected = crypto.createHmac('sha256', getJwtSecret()).update(data).digest('base64url');
    if (!constantTimeEqual(sig, expected)) return null;
    const decoded = JSON.parse(Buffer.from(data, 'base64url').toString('utf8')) as TokenPayload;
    if (!decoded.exp || decoded.exp < Math.floor(Date.now() / 1000)) return null;
    return decoded;
  } catch {
    return null;
  }
}

export function normalizeEgyptPhone(raw: string): { valid: boolean; local: string; whatsapp: string } {
  const digits = raw.replace(/\D/g, '');
  let local = digits;
  if (digits.startsWith('201') && digits.length === 12) {
    local = '0' + digits.slice(2);
  } else if (digits.startsWith('00201') && digits.length === 14) {
    local = '0' + digits.slice(4);
  }
  const valid = /^01[0125]\d{8}$/.test(local);
  const whatsapp = valid ? `2${local}` : '';
  return { valid, local, whatsapp };
}

export function normalizeNationalId(raw: string): { valid: boolean; clean: string } {
  const clean = raw.replace(/\D/g, '');
  return { valid: /^\d{14}$/.test(clean), clean };
}

export interface AuthenticatedRequest extends Request {
  user?: TokenPayload;
  ownerTokenUnlocked?: boolean;
}

export function attachAuth(req: AuthenticatedRequest, _res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim();
    const payload = verifyToken(token);
    if (payload) {
      req.user = payload;
    }
  }
  const ownerHeader = req.headers['x-owner-unlock-token'];
  if (typeof ownerHeader === 'string' && ownerHeader.trim()) {
    const ownerPayload = verifyToken(ownerHeader.trim());
    if (ownerPayload?.ownerUnlocked) {
      req.ownerTokenUnlocked = true;
    }
  }
  next();
}

export function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  if (!req.user) {
    res.status(401).json({ error: 'AUTH_REQUIRED', message: 'يرجى تسجيل الدخول أولاً.' });
    return;
  }
  next();
}

export function requireRole(...roles: UserRole[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ error: 'AUTH_REQUIRED', message: 'يرجى تسجيل الدخول أولاً.' });
      return;
    }
    if (!roles.includes(req.user.role)) {
      res.status(403).json({
        error: 'FORBIDDEN',
        message: 'ليس لديك صلاحية تنفيذ هذا الإجراء.',
      });
      return;
    }
    next();
  };
}

export function requireOwnerMaster(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const headerPassword = req.headers['x-owner-master-password'];
  const bodyPassword = typeof req.body?.masterPassword === 'string' ? req.body.masterPassword : undefined;
  const supplied = typeof headerPassword === 'string' ? headerPassword : bodyPassword;

  if (req.ownerTokenUnlocked) {
    next();
    return;
  }
  if (supplied && constantTimeEqual(supplied, getOwnerMasterPassword())) {
    next();
    return;
  }
  res.status(403).json({
    error: 'OWNER_MASTER_REQUIRED',
    message: 'يتطلب هذا القسم التحقق بكلمة المرور الرئيسية للمالك.',
  });
}

export function isFeatureEnabled(db: DatabaseSync, key: FeatureKey): boolean {
  const row = db
    .prepare('SELECT enabled FROM feature_flags WHERE feature_key = ?')
    .get(key) as { enabled: number } | undefined;
  return row ? row.enabled === 1 : false;
}

export function requireFeature(db: DatabaseSync, ...keys: FeatureKey[]) {
  return (_req: Request, res: Response, next: NextFunction): void => {
    for (const key of keys) {
      if (!isFeatureEnabled(db, key)) {
        res.status(403).json({
          error: 'MODULE_LOCKED',
          feature: key,
          message: 'هذا القسم أو الميزة مقفولة حالياً من قِبل المالك ولا يمكن استخدامها إلا بعد فتحها بكلمة مرور المالك.',
        });
        return;
      }
    }
    next();
  };
}
