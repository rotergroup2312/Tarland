import assert from 'node:assert/strict';
import test from 'node:test';
import type { NextFunction, Request, Response } from 'express';
import {
  checkLoginLockout,
  clearFailedLogins,
  generateSignedCsrfToken,
  hashPassword,
  recordFailedLogin,
  requireCookieOriginOrCsrf,
  resetAuthSecurityStateForTests,
  revokeSessionToken,
  signSessionToken,
  verifyPassword,
  verifySessionToken,
  verifySignedCsrfValue,
} from './auth.ts';

test('hashPassword and verifyPassword use salted scrypt and reject wrong passwords', () => {
  const hash1 = hashPassword('MyTravel2026!Secure');
  const hash2 = hashPassword('MyTravel2026!Secure');
  assert.notEqual(hash1, hash2, 'Each password hash must use a unique random salt');
  assert.equal(verifyPassword('MyTravel2026!Secure', hash1), true);
  assert.equal(verifyPassword('WrongPassword', hash1), false);
  assert.equal(verifyPassword('MyTravel2026!Secure', 'invalid-format'), false);
});

test('signSessionToken regenerates fresh jti per login and revokeSessionToken invalidates it', () => {
  resetAuthSecurityStateForTests();
  const token1 = signSessionToken({
    uid: 'adm-1',
    email: 'admin@mytravel.az',
    fullName: 'Super Admin',
    role: 'super_admin',
  });
  const token2 = signSessionToken({
    uid: 'adm-1',
    email: 'admin@mytravel.az',
    fullName: 'Super Admin',
    role: 'super_admin',
  });

  const verified1 = verifySessionToken(token1);
  const verified2 = verifySessionToken(token2);
  assert.ok(verified1);
  assert.ok(verified2);
  assert.notEqual(verified1.jti, verified2.jti, 'Each login must generate a fresh session ID (jti)');

  const tampered = `${token1.slice(0, -3)}xxx`;
  assert.equal(verifySessionToken(tampered), null);

  revokeSessionToken(token1);
  assert.equal(verifySessionToken(token1), null, 'Revoked session must fail verification');
  assert.ok(verifySessionToken(token2), 'Other active sessions remain valid');
});

test('CSRF tokens verify valid signed tokens and reject tampered values', () => {
  const csrf = generateSignedCsrfToken();
  assert.equal(verifySignedCsrfValue(csrf), true);
  assert.equal(verifySignedCsrfValue(`${csrf}x`), false);
  assert.equal(verifySignedCsrfValue('invalid.token'), false);
});

test('brute-force tracker locks after 5 consecutive failures and resets after clearFailedLogins', () => {
  resetAuthSecurityStateForTests();
  const key = 'admin:127.0.0.1:admin@mytravel.az';

  for (let i = 1; i <= 4; i++) {
    const state = recordFailedLogin(key);
    assert.equal(state.locked, false);
    assert.equal(state.remainingAttempts, 5 - i);
  }

  const fifth = recordFailedLogin(key);
  assert.equal(fifth.locked, true);
  assert.ok(fifth.retryAfterSeconds > 0);
  assert.equal(checkLoginLockout(key).locked, true);

  clearFailedLogins(key);
  const afterClear = checkLoginLockout(key);
  assert.equal(afterClear.locked, false);
  assert.equal(afterClear.remainingAttempts, 5);
});

function runOriginCsrfMiddleware(opts: {
  method: string;
  headers?: Record<string, string>;
  host?: string;
  cookies?: Record<string, string>;
}) {
  const state: { statusCode: number; body: unknown; nextCalled: boolean } = {
    statusCode: 200,
    body: null,
    nextCalled: false,
  };
  const req = {
    method: opts.method,
    headers: opts.headers || {},
    cookies: opts.cookies || {},
    get(name: string) {
      if (name.toLowerCase() === 'host') return opts.host || 'mytravel.az';
      return opts.headers?.[name.toLowerCase()];
    },
  } as unknown as Request;
  const res = {
    status(code: number) {
      state.statusCode = code;
      return this;
    },
    json(payload: unknown) {
      state.body = payload;
      return this;
    },
  } as unknown as Response;

  requireCookieOriginOrCsrf(req, res, (() => {
    state.nextCalled = true;
  }) as NextFunction);
  return state;
}

test('requireCookieOriginOrCsrf blocks cross-origin and plain POSTs while allowing safe/verified requests', () => {
  assert.equal(runOriginCsrfMiddleware({ method: 'GET' }).nextCalled, true);

  assert.equal(
    runOriginCsrfMiddleware({
      method: 'POST',
      headers: { authorization: 'Bearer test-token' },
    }).nextCalled,
    true
  );

  const csrf = generateSignedCsrfToken();
  assert.equal(
    runOriginCsrfMiddleware({
      method: 'POST',
      headers: { 'x-csrf-token': csrf },
      cookies: { mytravel_csrf: csrf },
    }).nextCalled,
    true
  );

  const crossOrigin = runOriginCsrfMiddleware({
    method: 'POST',
    host: 'mytravel.az',
    headers: {
      origin: 'https://evil.example',
      'x-requested-with': 'XMLHttpRequest',
    },
  });
  assert.equal(crossOrigin.nextCalled, false);
  assert.equal(crossOrigin.statusCode, 403);

  const missingHeader = runOriginCsrfMiddleware({
    method: 'POST',
    host: 'mytravel.az',
    headers: {
      origin: 'https://mytravel.az',
    },
  });
  assert.equal(missingHeader.nextCalled, false);
  assert.equal(missingHeader.statusCode, 403);

  assert.equal(
    runOriginCsrfMiddleware({
      method: 'DELETE',
      host: 'mytravel.az',
      headers: {
        origin: 'https://mytravel.az',
        'x-requested-with': 'XMLHttpRequest',
      },
    }).nextCalled,
    true
  );
});
