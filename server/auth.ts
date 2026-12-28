import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import type { StaffRole } from '../src/types/tarland.ts';

export interface SessionPayload {
  uid: string;
  email: string;
  fullName: string;
  role: StaffRole;
  jti: string;
  tokenType?: 'staff';
  exp: number;
}

export interface CustomerSessionPayload {
  id: string;
  email: string;
  fullName: string;
  phone?: string;
  jti: string;
  tokenType: 'customer';
  exp: number;
}

export interface AuthenticatedRequest extends Request {
  staffUser?: SessionPayload;
  customerUser?: CustomerSessionPayload;
}

export const ADMIN_SESSION_COOKIE = 'mytravel_admin_session';
export const CUSTOMER_SESSION_COOKIE = 'mytravel_customer_session';
export const CSRF_COOKIE_NAME = 'mytravel_csrf';

// Keep signing secret exclusively on server; generate strong ephemeral secret if env not yet set
const EPHEMERAL_SECRET = crypto.randomBytes(32).toString('hex');

function getSessionSecret(): string {
  const configured = process.env.SESSION_SECRET?.trim();
  if (configured && configured.length >= 16) return configured;
  return EPHEMERAL_SECRET;
}

export const TOKEN_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours
export const CUSTOMER_TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days
const CSRF_TTL_MS = 2 * 60 * 60 * 1000; // 2 hours

// Revoked session IDs (jti -> exp timestamp) for server-side logout invalidation
const revokedSessionJtis = new Map<string, number>();

function pruneRevokedSessions(): void {
  const now = Date.now();
  for (const [jti, exp] of revokedSessionJtis.entries()) {
    if (now > exp) revokedSessionJtis.delete(jti);
  }
}

// Brute-force login protection: 5 consecutive failures -> 15 minute temporary lockout
const MAX_LOGIN_FAILURES = 5;
const LOGIN_LOCKOUT_MS = 15 * 60 * 1000;
const LOGIN_WINDOW_MS = 15 * 60 * 1000;

interface LoginFailureRecord {
  failures: number;
  firstFailureAt: number;
  lockedUntil: number;
}

const loginFailureTracker = new Map<string, LoginFailureRecord>();

export interface LockoutStatus {
  locked: boolean;
  retryAfterSeconds: number;
  remainingAttempts: number;
}

export function checkLoginLockout(key: string): LockoutStatus {
  const now = Date.now();
  const rec = loginFailureTracker.get(key);
  if (!rec) {
    return { locked: false, retryAfterSeconds: 0, remainingAttempts: MAX_LOGIN_FAILURES };
  }
  if (rec.lockedUntil > now) {
    return {
      locked: true,
      retryAfterSeconds: Math.max(1, Math.ceil((rec.lockedUntil - now) / 1000)),
      remainingAttempts: 0,
    };
  }
  if (now - rec.firstFailureAt > LOGIN_WINDOW_MS) {
    loginFailureTracker.delete(key);
    return { locked: false, retryAfterSeconds: 0, remainingAttempts: MAX_LOGIN_FAILURES };
  }
  return {
    locked: false,
    retryAfterSeconds: 0,
    remainingAttempts: Math.max(0, MAX_LOGIN_FAILURES - rec.failures),
  };
}

export function recordFailedLogin(key: string): LockoutStatus {
  const now = Date.now();
  const existing = loginFailureTracker.get(key);
  let rec: LoginFailureRecord;
  if (!existing || now - existing.firstFailureAt > LOGIN_WINDOW_MS || (existing.lockedUntil > 0 && now > existing.lockedUntil)) {
    rec = { failures: 1, firstFailureAt: now, lockedUntil: 0 };
  } else {
    rec = { ...existing, failures: existing.failures + 1 };
  }

  if (rec.failures >= MAX_LOGIN_FAILURES) {
    rec.lockedUntil = now + LOGIN_LOCKOUT_MS;
  }
  loginFailureTracker.set(key, rec);

  return {
    locked: rec.lockedUntil > now,
    retryAfterSeconds: rec.lockedUntil > now ? Math.ceil((rec.lockedUntil - now) / 1000) : 0,
    remainingAttempts: Math.max(0, MAX_LOGIN_FAILURES - rec.failures),
  };
}

export function clearFailedLogins(key: string): void {
  loginFailureTracker.delete(key);
}

export function resetAuthSecurityStateForTests(): void {
  revokedSessionJtis.clear();
  loginFailureTracker.clear();
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;
  try {
    const derived = crypto.scryptSync(password, salt, 64);
    const expected = Buffer.from(expectedHex, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

function signPayload(payloadObj: object): string {
  const encodedPayload = Buffer.from(JSON.stringify(payloadObj), 'utf8').toString('base64url');
  const signature = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encodedPayload)
    .digest('base64url');
  return `${encodedPayload}.${signature}`;
}

function verifySignedPayload<T extends { exp?: number; jti?: string }>(token: string): T | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encodedPayload, providedSig] = parts;
  if (!encodedPayload || !providedSig) return null;

  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encodedPayload)
    .digest('base64url');

  const a = Buffer.from(providedSig, 'utf8');
  const b = Buffer.from(expectedSig, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }

  try {
    const payload = JSON.parse(Buffer.from(encodedPayload, 'base64url').toString('utf8')) as T;
    if (typeof payload.exp !== 'number' || Date.now() > payload.exp) return null;
    if (payload.jti && revokedSessionJtis.has(payload.jti)) return null;
    return payload;
  } catch {
    return null;
  }
}

export function signSessionToken(user: Omit<SessionPayload, 'exp' | 'tokenType' | 'jti'>): string {
  // Regenerate fresh cryptographic session ID (jti) on every login to prevent session fixation
  const payload: SessionPayload = {
    ...user,
    jti: crypto.randomBytes(16).toString('hex'),
    tokenType: 'staff',
    exp: Date.now() + TOKEN_TTL_MS,
  };
  return signPayload(payload);
}

export function verifySessionToken(token: string): SessionPayload | null {
  const payload = verifySignedPayload<Omit<SessionPayload, 'tokenType'> & { tokenType?: string }>(token);
  if (!payload || payload.tokenType === 'customer') return null;
  if (!payload.uid || !payload.email || !payload.role) return null;
  return payload as SessionPayload;
}

export function signCustomerToken(
  customer: Omit<CustomerSessionPayload, 'exp' | 'tokenType' | 'jti'>
): string {
  const payload: CustomerSessionPayload = {
    ...customer,
    jti: crypto.randomBytes(16).toString('hex'),
    tokenType: 'customer',
    exp: Date.now() + CUSTOMER_TOKEN_TTL_MS,
  };
  return signPayload(payload);
}

export function verifyCustomerToken(token: string): CustomerSessionPayload | null {
  const payload = verifySignedPayload<CustomerSessionPayload>(token);
  if (!payload || payload.tokenType !== 'customer') return null;
  if (!payload.id || !payload.email || !payload.fullName) return null;
  return payload;
}

export function revokeSessionToken(token: string | null): void {
  if (!token) return;
  pruneRevokedSessions();
  const payload = verifySignedPayload<{ jti?: string; exp?: number }>(token);
  if (payload?.jti && payload.exp) {
    revokedSessionJtis.set(payload.jti, payload.exp);
  }
}

// ==================== SECURE COOKIE & CSRF HELPERS ====================
export function parseCookies(req: Request): Record<string, string> {
  const header = req.headers.cookie;
  if (!header) return {};
  const result: Record<string, string> = {};
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    const key = part.slice(0, idx).trim();
    const rawVal = part.slice(idx + 1).trim();
    try {
      result[key] = decodeURIComponent(rawVal);
    } catch {
      result[key] = rawVal;
    }
  }
  return result;
}

export function isHttpsRequest(req: Request): boolean {
  if (req.secure) return true;
  const fwd = req.headers['x-forwarded-proto'];
  if (typeof fwd === 'string') {
    return fwd.split(',')[0].trim().toLowerCase() === 'https';
  }
  return false;
}

function appendSetCookie(res: Response, cookieStr: string): void {
  const existing = res.getHeader('Set-Cookie');
  if (!existing) {
    res.setHeader('Set-Cookie', [cookieStr]);
  } else if (Array.isArray(existing)) {
    res.setHeader('Set-Cookie', [...existing, cookieStr]);
  } else {
    res.setHeader('Set-Cookie', [String(existing), cookieStr]);
  }
}

export function setAuthCookie(
  res: Response,
  req: Request,
  cookieName: string,
  token: string,
  maxAgeMs: number
): void {
  const https = isHttpsRequest(req);
  const parts = [
    `${cookieName}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    `Max-Age=${Math.floor(maxAgeMs / 1000)}`,
    https ? 'SameSite=None' : 'SameSite=Lax',
  ];
  if (https) {
    parts.push('Secure', 'Partitioned');
  }
  appendSetCookie(res, parts.join('; '));
}

export function clearAuthCookie(res: Response, req: Request, cookieName: string): void {
  const https = isHttpsRequest(req);
  const parts = [
    `${cookieName}=`,
    'Path=/',
    'HttpOnly',
    'Max-Age=0',
    https ? 'SameSite=None' : 'SameSite=Lax',
  ];
  if (https) {
    parts.push('Secure', 'Partitioned');
  }
  appendSetCookie(res, parts.join('; '));
}

export function generateSignedCsrfToken(): string {
  const nonce = crypto.randomBytes(16).toString('hex');
  const exp = Date.now() + CSRF_TTL_MS;
  const body = `${nonce}.${exp}`;
  const sig = crypto.createHmac('sha256', getSessionSecret()).update(body).digest('base64url');
  return `${body}.${sig}`;
}

export function verifySignedCsrfValue(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 3) return false;
  const [nonce, expStr, providedSig] = parts;
  if (!nonce || !expStr || !providedSig) return false;
  const exp = Number(expStr);
  if (!Number.isFinite(exp) || Date.now() > exp) return false;
  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(`${nonce}.${expStr}`)
    .digest('base64url');
  const a = Buffer.from(providedSig, 'utf8');
  const b = Buffer.from(expectedSig, 'utf8');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export function issueCsrfToken(req: Request, res: Response): string {
  const token = generateSignedCsrfToken();
  const https = isHttpsRequest(req);
  const parts = [
    `${CSRF_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    `Max-Age=${Math.floor(CSRF_TTL_MS / 1000)}`,
    https ? 'SameSite=None' : 'SameSite=Lax',
  ];
  if (https) {
    parts.push('Secure', 'Partitioned');
  }
  appendSetCookie(res, parts.join('; '));
  return token;
}

export function verifyCsrfRequest(req: Request): boolean {
  const headerToken =
    (typeof req.headers['x-csrf-token'] === 'string' && req.headers['x-csrf-token'].trim()) ||
    (typeof req.body?._csrf === 'string' && req.body._csrf.trim()) ||
    '';
  if (!headerToken || !verifySignedCsrfValue(headerToken)) return false;

  const cookies = parseCookies(req);
  const cookieToken = cookies[CSRF_COOKIE_NAME];
  // If browser sent cookies, enforce double-submit cookie match via constant-time comparison
  if (cookieToken) {
    const a = Buffer.from(headerToken, 'utf8');
    const b = Buffer.from(cookieToken, 'utf8');
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  }
  // Signed stateless fallback when third-party iframe blocks cookies while token was freshly fetched
  return true;
}

export function requireCsrf(req: Request, res: Response, next: NextFunction): void {
  if (!verifyCsrfRequest(req)) {
    res.status(403).json({
      error: 'Güvenlik doğrulaması (CSRF) başarısız oldu. Lütfen sayfayı yenileyip tekrar deneyin.',
    });
    return;
  }
  next();
}

export function requireCookieOriginOrCsrf(req: Request, res: Response, next: NextFunction): void {
  const method = req.method.toUpperCase();
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') {
    next();
    return;
  }

  // Explicit Bearer authorization header cannot be injected by third-party forms/CSRF
  if (extractBearerToken(req)) {
    next();
    return;
  }

  // Valid signed CSRF header/cookie passes immediately
  if (verifyCsrfRequest(req)) {
    next();
    return;
  }

  // For cookie/session requests without Bearer/CSRF token, require same-origin + custom header
  const originHeader = typeof req.headers.origin === 'string' ? req.headers.origin.trim() : '';
  const hostHeader =
    (typeof req.headers['x-forwarded-host'] === 'string' && req.headers['x-forwarded-host'].split(',')[0].trim()) ||
    req.get('host') ||
    '';

  if (originHeader) {
    try {
      const originHost = new URL(originHeader).host;
      if (hostHeader && originHost.toLowerCase() !== hostHeader.toLowerCase()) {
        res.status(403).json({ error: 'Cross-origin sorğu rədd edildi.' });
        return;
      }
    } catch {
      res.status(403).json({ error: 'Etibarsız Origin başlığı.' });
      return;
    }
  }

  const hasCustomHeader =
    req.headers['x-requested-with'] === 'XMLHttpRequest' ||
    typeof req.headers['x-guest-session'] === 'string';
  if (!hasCustomHeader) {
    res.status(403).json({ error: 'Sorğu doğrulaması (CSRF/Origin) tələb olunur.' });
    return;
  }

  next();
}

export function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  return header.slice('Bearer '.length).trim() || null;
}

export function extractStaffToken(req: Request): string | null {
  const bearer = extractBearerToken(req);
  if (bearer) return bearer;
  const cookies = parseCookies(req);
  return cookies[ADMIN_SESSION_COOKIE] || null;
}

export function extractCustomerToken(req: Request): string | null {
  const bearer = extractBearerToken(req);
  if (bearer) return bearer;
  const cookies = parseCookies(req);
  return cookies[CUSTOMER_SESSION_COOKIE] || null;
}

export function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const token = extractStaffToken(req);
  if (!token) {
    res.status(401).json({ error: 'Giriş tələb olunur (sessiya tapılmadı).' });
    return;
  }
  const session = verifySessionToken(token);
  if (!session) {
    res.status(401).json({ error: 'Sessiya etibarsızdır və ya müddəti bitib.' });
    return;
  }
  req.staffUser = session;
  next();
}

export function requireRole(...roles: StaffRole[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.staffUser) {
      res.status(401).json({ error: 'Giriş tələb olunur.' });
      return;
    }
    if (!roles.includes(req.staffUser.role)) {
      res.status(403).json({ error: 'Bu əməliyyat üçün səlahiyyətiniz yoxdur.' });
      return;
    }
    next();
  };
}

export function optionalCustomerAuth(
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction
): void {
  const token = extractCustomerToken(req);
  if (token) {
    const customer = verifyCustomerToken(token);
    if (customer) {
      req.customerUser = customer;
    }
  }
  next();
}

export function requireCustomerAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void {
  const token = extractCustomerToken(req);
  if (!token) {
    res.status(401).json({ error: 'Müştəri hesabına giriş tələb olunur.' });
    return;
  }
  const customer = verifyCustomerToken(token);
  if (!customer) {
    res.status(401).json({ error: 'Müştəri sessiyası etibarsızdır və ya müddəti bitib.' });
    return;
  }
  req.customerUser = customer;
  next();
}
