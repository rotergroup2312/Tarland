import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mysql, { type RowDataPacket } from 'mysql2/promise';
import { z } from 'zod';
import { SEED_SETTINGS } from '../src/data/seedData.ts';
import { createSafeId } from '../src/utils/tarlandLogic.ts';
import { hashPassword } from './auth.ts';
import { applySchemaSql, reinitializeDatabaseFromEnv, seedMysqlIfEmpty } from './db.ts';
import { runMigrationsUp } from './migrations.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const PROJECT_ROOT = path.resolve(__dirname, '..');

let pendingDisableToken: string | null = null;
let pendingDisableExpiresAt = 0;

export function verifyInstallerDisableToken(token: string | undefined): boolean {
  if (!token || !pendingDisableToken || Date.now() > pendingDisableExpiresAt) {
    return false;
  }
  const a = Buffer.from(token.trim(), 'utf8');
  const b = Buffer.from(pendingDisableToken, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return false;
  }
  pendingDisableToken = null;
  pendingDisableExpiresAt = 0;
  return true;
}

export function setPendingDisableTokenForTests(token: string | null, ttlMs = 60_000): void {
  pendingDisableToken = token;
  pendingDisableExpiresAt = token ? Date.now() + ttlMs : 0;
}

export const dbConfigSchema = z.object({
  host: z
    .string()
    .trim()
    .min(1, 'Veritabanı sunucu adresi (host) zorunludur.')
    .max(255)
    .regex(/^[a-zA-Z0-9._:-]+$/, 'Geçersiz sunucu adresi formatı.'),
  port: z.coerce.number().int().min(1, 'Port 1-65535 arasında olmalıdır.').max(65535).default(3306),
  database: z
    .string()
    .trim()
    .min(1, 'Veritabanı adı zorunludur.')
    .max(64, 'Veritabanı adı en fazla 64 karakter olabilir.')
    .regex(/^[a-zA-Z0-9_]+$/, 'Veritabanı adı yalnızca harf, rakam ve alt çizgi (_) içerebilir.'),
  user: z.string().trim().min(1, 'Veritabanı kullanıcı adı zorunludur.').max(128),
  password: z.string().max(256).optional().default(''),
  ssl: z.boolean().optional().default(false),
});

export type InstallDbConfig = z.infer<typeof dbConfigSchema>;

export const adminSetupInputSchema = z
  .object({
    username: z
      .string()
      .trim()
      .min(3, 'Kullanıcı adı en az 3 karakter olmalıdır.')
      .max(60, 'Kullanıcı adı en fazla 60 karakter olabilir.')
      .regex(/^[a-zA-Z0-9._-]+$/, 'Kullanıcı adı yalnızca harf, rakam, nokta, tire ve alt çizgi içerebilir.'),
    fullName: z.string().trim().min(2, 'Ad ve soyad en az 2 karakter olmalıdır.').max(120).optional(),
    email: z.string().trim().email('Geçerli bir e-posta adresi giriniz.').max(191),
    password: z.string().min(8, 'Şifre en az 8 karakter olmalıdır.').max(128),
    confirmPassword: z.string().min(1, 'Şifre tekrarı zorunludur.').max(128),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Şifre ve şifre tekrarı birbiriyle eşleşmiyor.',
    path: ['confirmPassword'],
  });

export const siteSettingsInputSchema = z.object({
  siteName: z.string().trim().min(2, 'Site adı en az 2 karakter olmalıdır.').max(120),
  siteUrl: z
    .string()
    .trim()
    .url('Geçerli bir site adresi (https://...) giriniz.')
    .max(300)
    .refine((u) => u.startsWith('http://') || u.startsWith('https://'), 'URL http:// veya https:// ile başlamalıdır.'),
  siteEmail: z.string().trim().email('Geçerli bir iletişim e-postası giriniz.').max(191),
  whatsappNumber: z.string().trim().max(40).optional().default(''),
});

export const completeInstallSchema = z.object({
  db: dbConfigSchema,
  admin: adminSetupInputSchema,
  site: siteSettingsInputSchema,
});

export interface PasswordStrengthResult {
  valid: boolean;
  score: number;
  label: 'Çok Zayıf' | 'Zayıf' | 'Orta' | 'Güçlü' | 'Çok Güçlü';
  rules: {
    minLength: boolean;
    hasUpper: boolean;
    hasLower: boolean;
    hasNumber: boolean;
    hasSpecial: boolean;
  };
}

export function evaluatePasswordStrength(password: string): PasswordStrengthResult {
  const rules = {
    minLength: password.length >= 8,
    hasUpper: /[A-Z]/.test(password),
    hasLower: /[a-z]/.test(password),
    hasNumber: /\d/.test(password),
    hasSpecial: /[^A-Za-z0-9]/.test(password),
  };
  const score = Object.values(rules).filter(Boolean).length;
  const labels: PasswordStrengthResult['label'][] = [
    'Çok Zayıf',
    'Çok Zayıf',
    'Zayıf',
    'Orta',
    'Güçlü',
    'Çok Güçlü',
  ];
  return {
    valid: rules.minLength && rules.hasUpper && rules.hasLower && rules.hasNumber && rules.hasSpecial,
    score,
    label: labels[score] || 'Çok Zayıf',
    rules,
  };
}

export interface RequirementCheckItem {
  id: string;
  label: string;
  required: string;
  current: string;
  passed: boolean;
  hint?: string;
}

export interface InstallLockPayload {
  installedAt: string;
  version: string;
  siteName?: string;
  installerDisabled?: boolean;
  disabledAt?: string;
}

export function getLockFilePath(rootDir = PROJECT_ROOT): string {
  return path.join(rootDir, 'installed.lock');
}

export function isInstalled(rootDir = PROJECT_ROOT): boolean {
  return fs.existsSync(getLockFilePath(rootDir));
}

export function getInstallLockInfo(rootDir = PROJECT_ROOT): InstallLockPayload | null {
  const lockPath = getLockFilePath(rootDir);
  if (!fs.existsSync(lockPath)) return null;
  try {
    return JSON.parse(fs.readFileSync(lockPath, 'utf8')) as InstallLockPayload;
  } catch {
    return { installedAt: new Date().toISOString(), version: '1.0.0' };
  }
}

function sanitizeLogMeta(meta: unknown): unknown {
  if (!meta || typeof meta !== 'object') return meta;
  if (Array.isArray(meta)) return meta.map(sanitizeLogMeta);
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(meta as Record<string, unknown>)) {
    if (/pass|secret|token|key|auth/i.test(k)) {
      out[k] = '[REDACTED]';
    } else if (v && typeof v === 'object') {
      out[k] = sanitizeLogMeta(v);
    } else {
      out[k] = v;
    }
  }
  return out;
}

export function writeInstallLog(
  level: 'INFO' | 'WARN' | 'ERROR',
  message: string,
  meta?: Record<string, unknown>,
  rootDir = PROJECT_ROOT
): void {
  try {
    const logsDir = path.join(rootDir, 'logs');
    if (!fs.existsSync(logsDir)) {
      fs.mkdirSync(logsDir, { recursive: true, mode: 0o750 });
    }
    const entry = {
      timestamp: new Date().toISOString(),
      level,
      message,
      ...(meta ? { meta: sanitizeLogMeta(meta) } : {}),
    };
    fs.appendFileSync(path.join(logsDir, 'install.log'), `${JSON.stringify(entry)}\n`, {
      encoding: 'utf8',
      mode: 0o640,
    });
  } catch {
    // Fallback silently if log directory is temporarily read-only
  }
}

function testDirectoryWritable(dirPath: string, createIfMissing = false): { ok: boolean; detail: string } {
  try {
    if (!fs.existsSync(dirPath)) {
      if (!createIfMissing) return { ok: false, detail: 'Klasör bulunamadı' };
      fs.mkdirSync(dirPath, { recursive: true, mode: 0o755 });
    }
    const probe = path.join(dirPath, `.write-test-${crypto.randomBytes(4).toString('hex')}`);
    fs.writeFileSync(probe, 'ok', 'utf8');
    fs.unlinkSync(probe);
    return { ok: true, detail: 'Yazılabilir' };
  } catch {
    return { ok: false, detail: 'Yazma izni yok (chmod 755/775 gerekli)' };
  }
}

export function checkSystemRequirements(rootDir = PROJECT_ROOT): {
  allPassed: boolean;
  runtime: string;
  checks: RequirementCheckItem[];
} {
  const nodeMajor = Number(process.versions.node.split('.')[0] || 0);
  const nodePassed = nodeMajor >= 20;

  let cryptoPassed = false;
  let opensslVersion = 'Bilinmiyor';
  try {
    opensslVersion = process.versions.openssl || 'Etkin';
    const probeHash = crypto.scryptSync('probe', 'salt', 16);
    cryptoPassed = probeHash.length === 16;
  } catch {
    cryptoPassed = false;
  }

  const mysqlDriverPassed = typeof mysql.createPool === 'function' && typeof mysql.createConnection === 'function';

  let jsonUtf8Passed = false;
  try {
    const parsed = JSON.parse(JSON.stringify({ ok: 'Türkçe & Azərbaycan üğşıçöə' }));
    jsonUtf8Passed = parsed.ok === 'Türkçe & Azərbaycan üğşıçöə';
  } catch {
    jsonUtf8Passed = false;
  }

  const schemaPath = path.join(rootDir, 'database', 'schema.sql');
  const schemaExists = fs.existsSync(schemaPath);

  const rootWrite = testDirectoryWritable(rootDir, false);
  const uploadsWrite = testDirectoryWritable(path.join(rootDir, 'uploads'), true);
  const logsWrite = testDirectoryWritable(path.join(rootDir, 'logs'), true);

  const checks: RequirementCheckItem[] = [
    {
      id: 'node_version',
      label: 'Node.js Çalışma Zamanı',
      required: '>= 20.x',
      current: `v${process.versions.node}`,
      passed: nodePassed,
      hint: nodePassed ? undefined : 'Hosting panelinizden Node.js 20 veya üzeri bir sürüm seçiniz.',
    },
    {
      id: 'mysql_driver',
      label: 'MySQL Sürücüsü (mysql2/promise)',
      required: 'Hazır (Prepared Statements)',
      current: mysqlDriverPassed ? 'Yüklü ve aktif' : 'Eksik',
      passed: mysqlDriverPassed,
      hint: mysqlDriverPassed ? undefined : 'npm install komutunu çalıştırarak mysql2 paketini yükleyin.',
    },
    {
      id: 'openssl_crypto',
      label: 'OpenSSL & Kriptografi (scrypt / HMAC)',
      required: 'Aktif',
      current: cryptoPassed ? `OpenSSL ${opensslVersion}` : 'Devre dışı',
      passed: cryptoPassed,
    },
    {
      id: 'json_utf8',
      label: 'JSON & UTF-8 (utf8mb4) Desteği',
      required: 'Aktif',
      current: jsonUtf8Passed ? 'Destekleniyor' : 'Desteklenmiyor',
      passed: jsonUtf8Passed,
    },
    {
      id: 'schema_sql',
      label: 'Veritabanı Şema Dosyası (database/schema.sql)',
      required: 'Okunabilir',
      current: schemaExists ? 'Mevcut' : 'Bulunamadı',
      passed: schemaExists,
      hint: schemaExists ? undefined : 'database/schema.sql dosyasını sunucuya yüklediğinizden emin olun.',
    },
    {
      id: 'config_writable',
      label: 'Yapılandırma Klasörü Yazma İzni (.env & kilit)',
      required: 'Yazılabilir',
      current: rootWrite.detail,
      passed: rootWrite.ok,
      hint: rootWrite.ok ? undefined : 'Proje kök dizinine yazma izni verin.',
    },
    {
      id: 'uploads_writable',
      label: 'Uploads Klasörü Yazma İzni (uploads/)',
      required: 'Yazılabilir',
      current: uploadsWrite.detail,
      passed: uploadsWrite.ok,
      hint: uploadsWrite.ok ? undefined : 'uploads/ klasörüne chmod 755 veya 775 izni verin.',
    },
    {
      id: 'logs_writable',
      label: 'Log Klasörü Yazma İzni (logs/)',
      required: 'Yazılabilir',
      current: logsWrite.detail,
      passed: logsWrite.ok,
      hint: logsWrite.ok ? undefined : 'logs/ klasörüne yazma izni verin.',
    },
  ];

  return {
    allPassed: checks.every((c) => c.passed),
    runtime: `Node.js v${process.versions.node}`,
    checks,
  };
}

function mapMysqlErrorToTurkish(err: unknown): string {
  const code = (err as { code?: string })?.code || '';
  switch (code) {
    case 'ECONNREFUSED':
      return 'Veritabanı sunucusuna bağlanılamadı. Host adresi ve port bilgisini kontrol ediniz.';
    case 'ENOTFOUND':
      return 'Veritabanı sunucu adresi (host) çözümlenemedi. Lütfen host adını kontrol ediniz.';
    case 'ETIMEDOUT':
      return 'Veritabanı bağlantı isteği zaman aşımına uğradı. Güvenlik duvarı veya host ayarlarını kontrol ediniz.';
    case 'ER_ACCESS_DENIED_ERROR':
      return 'Veritabanı kullanıcı adı veya şifresi hatalı. Erişim bilgilerinizi kontrol ediniz.';
    case 'ER_DBACCESS_DENIED_ERROR':
      return 'Bu veritabanı kullanıcısının belirtilen veritabanına erişim veya oluşturma yetkisi yok.';
    case 'ER_BAD_DB_ERROR':
      return 'Belirtilen veritabanı bulunamadı ve otomatik oluşturma yetkisi mevcut değil. Lütfen hosting panelinden veritabanını oluşturup tekrar deneyin.';
    default:
      return 'Veritabanı bağlantısı kurulamadı. Bilgileri kontrol edip tekrar deneyin (ayrıntılar logs/install.log dosyasına kaydedildi).';
  }
}

export async function testDatabaseConnection(
  rawConfig: InstallDbConfig,
  rootDir = PROJECT_ROOT
): Promise<{ ok: boolean; databaseCreated: boolean; message: string; serverVersion?: string }> {
  const parsed = dbConfigSchema.safeParse(rawConfig);
  if (!parsed.success) {
    return {
      ok: false,
      databaseCreated: false,
      message: parsed.error.issues[0]?.message || 'Veritabanı bilgileri geçersiz.',
    };
  }
  const cfg = parsed.data;
  const sslOption = cfg.ssl ? { rejectUnauthorized: true } : undefined;
  let databaseCreated = false;

  // Step A: Try connecting without DB first to create DB if missing
  let baseConn: mysql.Connection | null = null;
  try {
    baseConn = await mysql.createConnection({
      host: cfg.host,
      port: cfg.port,
      user: cfg.user,
      password: cfg.password,
      charset: 'utf8mb4',
      connectTimeout: 6000,
      ssl: sslOption,
    });
    const [existingDbs] = await baseConn.execute<RowDataPacket[]>(
      'SELECT SCHEMA_NAME FROM INFORMATION_SCHEMA.SCHEMATA WHERE SCHEMA_NAME = ? LIMIT 1',
      [cfg.database]
    );
    if (existingDbs.length === 0) {
      // cfg.database is strictly validated against /^[a-zA-Z0-9_]+$/
      await baseConn.query(
        `CREATE DATABASE IF NOT EXISTS \`${cfg.database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
      );
      databaseCreated = true;
    }
  } catch (err) {
    const code = (err as { code?: string })?.code;
    // Shared hosting often denies connecting without database name or CREATE DATABASE;
    // fall through to direct DB connection check if DB was pre-created in cPanel/hPanel.
    writeInstallLog('WARN', 'Veritabanı otomatik oluşturma atlandı, doğrudan bağlantı deneniyor', {
      code,
      host: cfg.host,
      port: cfg.port,
      database: cfg.database,
    }, rootDir);
  } finally {
    if (baseConn) {
      await baseConn.end().catch(() => undefined);
    }
  }

  // Step B: Verify direct connection to target database
  let dbConn: mysql.Connection | null = null;
  try {
    dbConn = await mysql.createConnection({
      host: cfg.host,
      port: cfg.port,
      database: cfg.database,
      user: cfg.user,
      password: cfg.password,
      charset: 'utf8mb4',
      connectTimeout: 6000,
      ssl: sslOption,
    });
    const [rows] = await dbConn.execute<RowDataPacket[]>('SELECT VERSION() AS ver');
    const serverVersion = String(rows[0]?.ver || 'MySQL');
    writeInstallLog('INFO', 'Veritabanı bağlantı testi başarılı', {
      host: cfg.host,
      port: cfg.port,
      database: cfg.database,
      databaseCreated,
      serverVersion,
    }, rootDir);
    return {
      ok: true,
      databaseCreated,
      serverVersion,
      message: databaseCreated
        ? `Veritabanı (${cfg.database}) otomatik oluşturuldu ve bağlantı doğrulandı (${serverVersion}).`
        : `Veritabanı bağlantısı başarılı (${serverVersion}).`,
    };
  } catch (err) {
    writeInstallLog('ERROR', 'Veritabanı bağlantı testi başarısız', {
      code: (err as { code?: string })?.code,
      message: (err as Error)?.message,
      host: cfg.host,
      port: cfg.port,
      database: cfg.database,
    }, rootDir);
    return {
      ok: false,
      databaseCreated: false,
      message: mapMysqlErrorToTurkish(err),
    };
  } finally {
    if (dbConn) {
      await dbConn.end().catch(() => undefined);
    }
  }
}

export async function setupDatabaseTables(
  rawConfig: InstallDbConfig,
  rootDir = PROJECT_ROOT
): Promise<{ ok: boolean; tablesCreated: number; message: string }> {
  const parsed = dbConfigSchema.safeParse(rawConfig);
  if (!parsed.success) {
    return {
      ok: false,
      tablesCreated: 0,
      message: parsed.error.issues[0]?.message || 'Veritabanı bilgileri geçersiz.',
    };
  }
  const cfg = parsed.data;
  const tempPool = mysql.createPool({
    host: cfg.host,
    port: cfg.port,
    database: cfg.database,
    user: cfg.user,
    password: cfg.password,
    charset: 'utf8mb4',
    waitForConnections: true,
    connectionLimit: 4,
    multipleStatements: false,
    ssl: cfg.ssl ? { rejectUnauthorized: true } : undefined,
  });

  try {
    // 1. Idempotent DDL (CREATE TABLE IF NOT EXISTS, InnoDB, utf8mb4, indexes & FKs)
    await applySchemaSql(tempPool);
    await runMigrationsUp(tempPool);

    // 2. Seed default rows safely
    await seedMysqlIfEmpty(tempPool);

    const [tableRows] = await tempPool.execute<RowDataPacket[]>(
      'SELECT COUNT(*) AS cnt FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_SCHEMA = ?',
      [cfg.database]
    );
    const tablesCreated = Number(tableRows[0]?.cnt ?? 0);

    writeInstallLog('INFO', 'Veritabanı tabloları ve varsayılan veriler hazırlandı', {
      database: cfg.database,
      tablesCreated,
    }, rootDir);

    return {
      ok: true,
      tablesCreated,
      message: `${tablesCreated} tablo (utf8mb4, InnoDB) ve başlangıç verileri başarıyla hazırlandı.`,
    };
  } catch (err) {
    writeInstallLog('ERROR', 'Tablo oluşturma sırasında hata oluştu', {
      code: (err as { code?: string })?.code,
      message: (err as Error)?.message,
      database: cfg.database,
    }, rootDir);
    return {
      ok: false,
      tablesCreated: 0,
      message:
        'Tablolar oluşturulurken bir hata oluştu. Veritabanı yetkilerinizi kontrol edip tekrar deneyin (ayrıntılar logs/install.log dosyasında).',
    };
  } finally {
    await tempPool.end().catch(() => undefined);
  }
}

export function escapeEnvValue(value: string): string {
  const clean = value.replace(/\r?\n/g, '');
  if (/[\s#"'`$=]/.test(clean)) {
    return `"${clean.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;
  }
  return clean;
}

export function buildEnvFileContent(params: {
  db: InstallDbConfig;
  siteUrl: string;
  sessionSecret: string;
  existingEnv?: string;
}): string {
  const managed = new Map<string, string>([
    ['PORT', process.env.PORT || '3000'],
    ['NODE_ENV', process.env.NODE_ENV || 'production'],
    ['APP_URL', params.siteUrl.replace(/\/+$/, '')],
    ['SESSION_SECRET', params.sessionSecret],
    ['MYSQL_HOST', params.db.host],
    ['MYSQL_PORT', String(params.db.port)],
    ['MYSQL_DATABASE', params.db.database],
    ['MYSQL_USER', params.db.user],
    ['MYSQL_PASSWORD', params.db.password],
    ['MYSQL_SSL', params.db.ssl ? 'true' : 'false'],
  ]);

  const preservedLines: string[] = [];
  if (params.existingEnv) {
    for (const rawLine of params.existingEnv.split(/\r?\n/)) {
      const trimmed = rawLine.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eqIdx = trimmed.indexOf('=');
      if (eqIdx <= 0) continue;
      const key = trimmed.slice(0, eqIdx).trim();
      if (!managed.has(key)) {
        preservedLines.push(rawLine);
      }
    }
  }

  const lines: string[] = [
    '# Tarland Travel Kurulum Sihirbazı tarafından oluşturuldu',
    `# Tarih: ${new Date().toISOString()}`,
    '',
  ];
  for (const [key, val] of managed.entries()) {
    lines.push(`${key}=${escapeEnvValue(val)}`);
  }
  if (preservedLines.length > 0) {
    lines.push('', '# Korunan mevcut ortam değişkenleri', ...preservedLines);
  }
  lines.push('');
  return lines.join('\n');
}

export async function completeInstallation(
  rawPayload: unknown,
  rootDir = PROJECT_ROOT
): Promise<{ ok: boolean; message: string; adminEmail?: string; disableToken?: string }> {
  if (isInstalled(rootDir)) {
    return {
      ok: false,
      message: 'Kurulum zaten tamamlanmış ve kilitlenmiştir.',
    };
  }

  const parsed = completeInstallSchema.safeParse(rawPayload);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message || 'Kurulum bilgileri eksik veya hatalı.',
    };
  }

  const { db, admin, site } = parsed.data;
  const strength = evaluatePasswordStrength(admin.password);
  if (!strength.valid) {
    return {
      ok: false,
      message:
        'Yönetici şifresi en az 8 karakter olmalı ve büyük harf, küçük harf, rakam ile özel karakter içermelidir.',
    };
  }

  const tempPool = mysql.createPool({
    host: db.host,
    port: db.port,
    database: db.database,
    user: db.user,
    password: db.password,
    charset: 'utf8mb4',
    waitForConnections: true,
    connectionLimit: 4,
    multipleStatements: false,
    ssl: db.ssl ? { rejectUnauthorized: true } : undefined,
  });

  const conn = await tempPool.getConnection().catch((err) => {
    writeInstallLog('ERROR', 'Kurulum tamamlama aşamasında MySQL bağlantısı kurulamadı', {
      code: (err as { code?: string })?.code,
      message: (err as Error)?.message,
    }, rootDir);
    return null;
  });

  if (!conn) {
    await tempPool.end().catch(() => undefined);
    return {
      ok: false,
      message: 'Veritabanına bağlanılamadı. Lütfen 2. adımdaki bilgileri kontrol ediniz.',
    };
  }

  try {
    // Ensure tables exist idempotently even if user retried after interruption
    await applySchemaSql(tempPool);
    await runMigrationsUp(tempPool);
    await seedMysqlIfEmpty(tempPool);

    // Transactional write for Admin account + Site Settings
    await conn.beginTransaction();

    const normalizedEmail = admin.email.trim().toLowerCase();
    const displayName = (admin.fullName || admin.username).trim();
    const passwordHash = hashPassword(admin.password);
    const adminUid = createSafeId('adm');

    await conn.execute(
      `INSERT INTO users (uid, email, full_name, password_hash, role, active)
       VALUES (?, ?, ?, ?, 'super_admin', 1)
       ON DUPLICATE KEY UPDATE full_name = VALUES(full_name), password_hash = VALUES(password_hash), role = 'super_admin', active = 1`,
      [adminUid, normalizedEmail, displayName, passwordHash]
    );

    const [kvRows] = await conn.execute<RowDataPacket[]>(
      "SELECT data_json FROM cms_kv WHERE doc_key = 'settings' LIMIT 1"
    );
    let currentSettings = structuredClone(SEED_SETTINGS);
    if (kvRows.length > 0) {
      const raw = kvRows[0].data_json;
      currentSettings = typeof raw === 'string' ? JSON.parse(raw) : raw;
    }

    const updatedSettings = {
      ...currentSettings,
      siteName: site.siteName,
      email: site.siteEmail,
      ...(site.whatsappNumber ? { whatsappNumber: site.whatsappNumber } : {}),
    };

    await conn.execute(
      `INSERT INTO cms_kv (doc_key, data_json) VALUES ('settings', ?)
       ON DUPLICATE KEY UPDATE data_json = VALUES(data_json)`,
      [JSON.stringify(updatedSettings)]
    );

    await conn.commit();

    // Write .env securely (0600) and reload live process.env
    const envPath = path.join(rootDir, '.env');
    const existingEnv = fs.existsSync(envPath) ? fs.readFileSync(envPath, 'utf8') : undefined;
    const sessionSecret =
      process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim().length >= 32
        ? process.env.SESSION_SECRET.trim()
        : crypto.randomBytes(32).toString('hex');

    const envContent = buildEnvFileContent({
      db,
      siteUrl: site.siteUrl,
      sessionSecret,
      existingEnv,
    });
    fs.writeFileSync(envPath, envContent, { encoding: 'utf8', mode: 0o600 });

    // Apply immediately to live runtime process
    process.env.APP_URL = site.siteUrl.replace(/\/+$/, '');
    process.env.SESSION_SECRET = sessionSecret;
    process.env.MYSQL_HOST = db.host;
    process.env.MYSQL_PORT = String(db.port);
    process.env.MYSQL_DATABASE = db.database;
    process.env.MYSQL_USER = db.user;
    process.env.MYSQL_PASSWORD = db.password;
    process.env.MYSQL_SSL = db.ssl ? 'true' : 'false';

    // Write installed.lock so /install cannot re-run
    const lockPayload: InstallLockPayload = {
      installedAt: new Date().toISOString(),
      version: '1.0.0',
      siteName: site.siteName,
      installerDisabled: false,
    };
    fs.writeFileSync(getLockFilePath(rootDir), JSON.stringify(lockPayload, null, 2), {
      encoding: 'utf8',
      mode: 0o600,
    });

    await reinitializeDatabaseFromEnv();

    writeInstallLog('INFO', 'Kurulum başarıyla tamamlandı ve installed.lock oluşturuldu', {
      database: db.database,
      siteName: site.siteName,
      adminEmail: normalizedEmail,
    }, rootDir);

    pendingDisableToken = crypto.randomBytes(24).toString('hex');
    pendingDisableExpiresAt = Date.now() + 15 * 60 * 1000;

    return {
      ok: true,
      adminEmail: normalizedEmail,
      disableToken: pendingDisableToken,
      message: 'Kurulum başarıyla tamamlandı! Yönetici hesabınız ve site ayarlarınız kaydedildi.',
    };
  } catch (err) {
    await conn.rollback().catch(() => undefined);
    writeInstallLog('ERROR', 'Kurulum işlemi sırasında hata oluştu ve transaction geri alındı (rollback)', {
      code: (err as { code?: string })?.code,
      message: (err as Error)?.message,
    }, rootDir);
    return {
      ok: false,
      message:
        'Kurulum kaydedilirken bir hata oluştu ve veritabanı değişikliği güvenli şekilde geri alındı. Ayrıntılar logs/install.log dosyasına yazıldı.',
    };
  } finally {
    conn.release();
    await tempPool.end().catch(() => undefined);
  }
}

export function disableInstaller(rootDir = PROJECT_ROOT): { ok: boolean; message: string } {
  const lockPath = getLockFilePath(rootDir);
  if (!fs.existsSync(lockPath)) {
    return {
      ok: false,
      message: 'Kurulum henüz tamamlanmamış.',
    };
  }
  const current = getInstallLockInfo(rootDir) || {
    installedAt: new Date().toISOString(),
    version: '1.0.0',
  };
  const updated: InstallLockPayload = {
    ...current,
    installerDisabled: true,
    disabledAt: new Date().toISOString(),
  };
  fs.writeFileSync(lockPath, JSON.stringify(updated, null, 2), {
    encoding: 'utf8',
    mode: 0o600,
  });
  writeInstallLog('INFO', 'Kurulum sihirbazı yönetici tarafından devre dışı bırakıldı', undefined, rootDir);
  return {
    ok: true,
    message: 'Kurulum sihirbazı kalıcı olarak kilitlendi ve devre dışı bırakıldı.',
  };
}
