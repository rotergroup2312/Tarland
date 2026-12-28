import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {
  buildEnvFileContent,
  checkSystemRequirements,
  completeInstallation,
  dbConfigSchema,
  disableInstaller,
  evaluatePasswordStrength,
  getInstallLockInfo,
  isInstalled,
  setPendingDisableTokenForTests,
  verifyInstallerDisableToken,
  writeInstallLog,
} from './installer.ts';

test('evaluatePasswordStrength enforces all 5 strong password rules', () => {
  assert.equal(evaluatePasswordStrength('short').valid, false);
  assert.equal(evaluatePasswordStrength('alllowercase1!').valid, false);
  assert.equal(evaluatePasswordStrength('ALLUPPERCASE1!').valid, false);
  assert.equal(evaluatePasswordStrength('NoSpecialChar123').valid, false);
  assert.equal(evaluatePasswordStrength('NoDigitsHere!').valid, false);

  const strong = evaluatePasswordStrength('MyTravel#2026');
  assert.equal(strong.valid, true);
  assert.equal(strong.score, 5);
  assert.equal(strong.label, 'Çok Güçlü');
});

test('dbConfigSchema rejects unsafe SQL characters in database name', () => {
  const bad = dbConfigSchema.safeParse({
    host: '127.0.0.1',
    port: 3306,
    database: 'mytravel; DROP TABLE users;--',
    user: 'root',
    password: '',
  });
  assert.equal(bad.success, false);

  const good = dbConfigSchema.safeParse({
    host: '127.0.0.1',
    port: 3306,
    database: 'mytravel_prod_2026',
    user: 'mytravel_user',
    password: 'secret',
  });
  assert.equal(good.success, true);
});

test('checkSystemRequirements verifies runtime, mysql2, schema.sql, and folder permissions', () => {
  const res = checkSystemRequirements();
  assert.equal(res.allPassed, true);
  assert.ok(res.checks.some((c) => c.id === 'node_version' && c.passed));
  assert.ok(res.checks.some((c) => c.id === 'mysql_driver' && c.passed));
  assert.ok(res.checks.some((c) => c.id === 'schema_sql' && c.passed));
  assert.ok(res.checks.some((c) => c.id === 'uploads_writable' && c.passed));
});

test('buildEnvFileContent formats variables safely and preserves unrelated env entries', () => {
  const envStr = buildEnvFileContent({
    db: {
      host: '127.0.0.1',
      port: 3306,
      database: 'mytravel_db',
      user: 'db_user',
      password: 'p@ss#word with space',
      ssl: false,
    },
    siteUrl: 'https://mytravel.az/',
    sessionSecret: 'a'.repeat(64),
    existingEnv: 'STRIPE_SECRET_KEY=sk_test_123\nMYSQL_HOST=oldhost\n',
  });

  assert.match(envStr, /APP_URL=https:\/\/mytravel\.az/);
  assert.match(envStr, /MYSQL_HOST=127\.0\.0\.1/);
  assert.match(envStr, /MYSQL_PASSWORD="p@ss#word with space"/);
  assert.match(envStr, /STRIPE_SECRET_KEY=sk_test_123/);
  assert.doesNotMatch(envStr, /oldhost/);
});

test('writeInstallLog redacts secrets and installed.lock blocks re-installation', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'mytravel-install-test-'));
  try {
    writeInstallLog('ERROR', 'DB test failed', { host: 'db.local', password: 'SuperSecretPassword!' }, tmpDir);
    const logContent = fs.readFileSync(path.join(tmpDir, 'logs', 'install.log'), 'utf8');
    assert.ok(logContent.includes('[REDACTED]'));
    assert.ok(!logContent.includes('SuperSecretPassword!'));

    assert.equal(isInstalled(tmpDir), false);
    fs.writeFileSync(
      path.join(tmpDir, 'installed.lock'),
      JSON.stringify({ installedAt: new Date().toISOString(), version: '1.0.0' }),
      'utf8'
    );
    assert.equal(isInstalled(tmpDir), true);

    const blocked = await completeInstallation({}, tmpDir);
    assert.equal(blocked.ok, false);
    assert.match(blocked.message, /kilitlenmiştir/i);

    const disabled = disableInstaller(tmpDir);
    assert.equal(disabled.ok, true);
    assert.equal(getInstallLockInfo(tmpDir)?.installerDisabled, true);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('verifyInstallerDisableToken is single-use and rejects wrong or expired tokens', () => {
  setPendingDisableTokenForTests('one-time-token-123', 60_000);
  assert.equal(verifyInstallerDisableToken('wrong-token'), false);
  assert.equal(verifyInstallerDisableToken('one-time-token-123'), true);
  assert.equal(verifyInstallerDisableToken('one-time-token-123'), false, 'Token must be invalidated after first use');

  setPendingDisableTokenForTests('expired-token', -10);
  assert.equal(verifyInstallerDisableToken('expired-token'), false);
  setPendingDisableTokenForTests(null);
});
