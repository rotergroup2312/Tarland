#!/usr/bin/env node
/**
 * Tarland Travel — Hostinger MySQL Kurulum, Migration & Paketleme Aracı (Installer)
 *
 * Kullanım örnekleri:
 *   node deploy/hostinger-install.mjs
 *   node deploy/hostinger-install.mjs --domain=tarlandtravel.az --package --yes
 *   node deploy/hostinger-install.mjs --migrate-only --yes
 *   node deploy/hostinger-install.mjs --domain=tarlandtravel.az --mysql-host=localhost --mysql-db=u123_tarland --mysql-user=u123_admin --mysql-password=SIFRE --admin-email=admin@tarlandtravel.az --admin-password=GucluSifre123 --yes
 */

import crypto from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const RELEASE_DIR = path.join(ROOT_DIR, 'release');
const SCHEMA_SQL_PATH = path.join(ROOT_DIR, 'database', 'schema.sql');

const DOMAIN_REGEX =
  /^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;

function parseArgs(argv) {
  const opts = {
    domain: '',
    target: '',
    mysqlHost: '',
    mysqlPort: '3306',
    mysqlDb: '',
    mysqlUser: '',
    mysqlPassword: '',
    adminEmail: '',
    adminPassword: '',
    packageZip: false,
    migrateOnly: false,
    skipInstall: false,
    skipTests: false,
    yes: false,
    help: false,
  };

  const mapFlag = (key, val) => {
    switch (key) {
      case '--domain':
        opts.domain = val;
        break;
      case '--target':
        opts.target = val;
        break;
      case '--mysql-host':
        opts.mysqlHost = val;
        break;
      case '--mysql-port':
        opts.mysqlPort = val;
        break;
      case '--mysql-db':
        opts.mysqlDb = val;
        break;
      case '--mysql-user':
        opts.mysqlUser = val;
        break;
      case '--mysql-password':
        opts.mysqlPassword = val;
        break;
      case '--admin-email':
        opts.adminEmail = val;
        break;
      case '--admin-password':
        opts.adminPassword = val;
        break;
      default:
        break;
    }
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') opts.help = true;
    else if (arg === '--package' || arg === '-p') opts.packageZip = true;
    else if (arg === '--migrate-only') opts.migrateOnly = true;
    else if (arg === '--skip-install') opts.skipInstall = true;
    else if (arg === '--skip-tests') opts.skipTests = true;
    else if (arg === '--yes' || arg === '-y') opts.yes = true;
    else if (arg.includes('=')) {
      const idx = arg.indexOf('=');
      mapFlag(arg.slice(0, idx), arg.slice(idx + 1).trim());
    } else if (arg.startsWith('--') && argv[i + 1]) {
      mapFlag(arg, argv[++i].trim());
    }
  }
  return opts;
}

function logStep(step, msg) {
  console.log(`\n[${step}] ${msg}`);
}

function runCommand(cmd, args, label) {
  console.log(`  → ${label}: ${cmd} ${args.join(' ')}`);
  const res = spawnSync(cmd, args, {
    cwd: ROOT_DIR,
    stdio: 'inherit',
  });
  if (res.status !== 0) {
    throw new Error(`Komut başarısız oldu (${cmd} ${args.join(' ')}). Çıkış kodu: ${res.status}`);
  }
}

function normalizeDomain(raw) {
  return raw
    .trim()
    .replace(/^https?:\/\//i, '')
    .replace(/\/.*$/, '')
    .toLowerCase();
}

function updateSeoDomainFiles(domain) {
  const origin = `https://${domain}`;
  const robotsPath = path.join(ROOT_DIR, 'public', 'robots.txt');
  const sitemapPath = path.join(ROOT_DIR, 'public', 'sitemap.xml');

  if (fs.existsSync(robotsPath)) {
    const content = fs.readFileSync(robotsPath, 'utf8');
    const updated = content.replace(
      /Sitemap:\s*https?:\/\/[^\s]+/i,
      `Sitemap: ${origin}/sitemap.xml`
    );
    fs.writeFileSync(robotsPath, updated, 'utf8');
  }

  if (fs.existsSync(sitemapPath)) {
    const content = fs.readFileSync(sitemapPath, 'utf8');
    const updated = content.replace(/https?:\/\/[a-zA-Z0-9.-]+(?=\/|<)/g, origin);
    fs.writeFileSync(sitemapPath, updated, 'utf8');
  }
}

function writeSecureEnvFile(destDir, cfg) {
  const envPath = path.join(destDir, '.env');
  const sessionSecret = crypto.randomBytes(32).toString('hex');
  const sanitize = (v) => String(v ?? '').replace(/[\r\n]/g, '');

  const lines = [
    '# Tarland Travel — Hostinger Production Environment (Otomatik oluşturuldu)',
    'PORT=3000',
    'NODE_ENV=production',
    `APP_URL=https://${sanitize(cfg.domain || 'tarlandtravel.az')}`,
    `SESSION_SECRET=${sessionSecret}`,
    '',
    '# Hostinger MySQL Veritabanı',
    `MYSQL_HOST=${sanitize(cfg.mysqlHost || 'localhost')}`,
    `MYSQL_PORT=${sanitize(cfg.mysqlPort || '3306')}`,
    `MYSQL_DATABASE=${sanitize(cfg.mysqlDb)}`,
    `MYSQL_USER=${sanitize(cfg.mysqlUser)}`,
    `MYSQL_PASSWORD=${sanitize(cfg.mysqlPassword)}`,
    'MYSQL_SSL=false',
    '',
    '# Super Admin Hesabı',
    `ADMIN_EMAIL=${sanitize(cfg.adminEmail)}`,
    `ADMIN_PASSWORD=${sanitize(cfg.adminPassword)}`,
    'ADMIN_NAME=Tarland Super Admin',
    '',
  ];

  fs.writeFileSync(envPath, lines.join('\n'), { encoding: 'utf8', mode: 0o600 });
  return envPath;
}

async function testAndMigrateMysql(cfg) {
  const mysql = await import('mysql2/promise');
  const connection = await mysql.createConnection({
    host: cfg.mysqlHost || process.env.MYSQL_HOST || 'localhost',
    port: Number(cfg.mysqlPort || process.env.MYSQL_PORT || 3306),
    database: cfg.mysqlDb || process.env.MYSQL_DATABASE,
    user: cfg.mysqlUser || process.env.MYSQL_USER,
    password: cfg.mysqlPassword || process.env.MYSQL_PASSWORD || '',
    charset: 'utf8mb4',
    multipleStatements: false,
  });

  try {
    await connection.query('SELECT 1');
    console.log('  ✓ MySQL bağlantısı doğrulandı.');

    const sqlText = fs.readFileSync(SCHEMA_SQL_PATH, 'utf8');
    const statements = sqlText
      .split(/;\s*(?:\r?\n|$)/)
      .map((s) => s.trim())
      .filter((s) => s.length > 0 && !s.startsWith('--'));

    for (const stmt of statements) {
      await connection.query(stmt);
    }
    console.log(`  ✓ database/schema.sql başarıyla uygulandı (${statements.length} SQL komutu).`);

    // Apply additive migrations cleanly (e.g. 001_add_tour_available_spots, 002_add_ecommerce_flags_and_checkout)
    await connection.query(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        version VARCHAR(64) NOT NULL PRIMARY KEY,
        applied_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    const migrationsDir = path.join(ROOT_DIR, 'database', 'migrations');
    if (fs.existsSync(migrationsDir)) {
      const [appliedRows] = await connection.query('SELECT version FROM schema_migrations');
      const applied = new Set(Array.isArray(appliedRows) ? appliedRows.map((r) => String(r.version)) : []);
      const upFiles = fs
        .readdirSync(migrationsDir)
        .filter((f) => f.endsWith('.up.sql'))
        .sort();
      for (const file of upFiles) {
        const version = file.slice(0, -'.up.sql'.length);
        if (applied.has(version)) continue;
        if (version === '001_add_tour_available_spots') {
          const [colRows] = await connection.execute(
            `SELECT COUNT(*) AS cnt FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'tours' AND COLUMN_NAME = 'available_spots'`
          );
          if (Number(colRows?.[0]?.cnt ?? 0) === 0) {
            const migSql = fs.readFileSync(path.join(migrationsDir, file), 'utf8');
            for (const stmt of migSql.split(/;\s*(?:\r?\n|$)/).map((s) => s.trim()).filter((s) => s && !s.startsWith('--'))) {
              await connection.query(stmt);
            }
          }
        } else {
          const migSql = fs.readFileSync(path.join(migrationsDir, file), 'utf8');
          for (const stmt of migSql.split(/;\s*(?:\r?\n|$)/).map((s) => s.trim()).filter((s) => s && !s.startsWith('--'))) {
            await connection.query(stmt);
          }
        }
        await connection.execute('INSERT IGNORE INTO schema_migrations (version) VALUES (?)', [version]);
      }
      console.log('  ✓ Veritabanı migration dosyaları doğrulandı.');
    }

    if (cfg.adminEmail && cfg.adminPassword && cfg.adminPassword.length >= 8) {
      const salt = crypto.randomBytes(16).toString('hex');
      const derived = crypto.scryptSync(cfg.adminPassword, salt, 64).toString('hex');
      const passwordHash = `${salt}:${derived}`;
      const uid = `adm-${Date.now().toString(36)}`;
      await connection.execute(
        `INSERT INTO users (uid, email, full_name, password_hash, role, active)
         VALUES (?, ?, ?, ?, 'super_admin', 1)
         ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash), role = 'super_admin', active = 1`,
        [uid, cfg.adminEmail.toLowerCase(), 'Tarland Super Admin', passwordHash]
      );
      console.log(`  ✓ Super Admin hesabı MySQL users tablosuna kaydedildi (${cfg.adminEmail}).`);
    }
  } finally {
    await connection.end();
  }
}

function verifyBuildArtifacts() {
  const required = [
    'index.html',
    '.htaccess',
    'robots.txt',
    'sitemap.xml',
    'assets',
    path.join('src', 'assets', 'images'),
  ];

  const missing = required.filter((rel) => !fs.existsSync(path.join(DIST_DIR, rel)));
  if (missing.length > 0) {
    throw new Error(`Derleme çıktısında eksik dosyalar var: ${missing.join(', ')}`);
  }

  const imagesDir = path.join(DIST_DIR, 'src', 'assets', 'images');
  const imageFiles = fs.readdirSync(imagesDir).filter((f) => /\.(jpg|jpeg|png|webp)$/i.test(f));
  console.log(
    `  ✓ Doğrulanan dosyalar: index.html, .htaccess, robots.txt, sitemap.xml, ${imageFiles.length} görsel`
  );
}

function createReleaseArchive() {
  fs.mkdirSync(RELEASE_DIR, { recursive: true });
  const stageDir = path.join(RELEASE_DIR, 'tarland-hostinger-mysql');
  fs.rmSync(stageDir, { recursive: true, force: true });
  fs.mkdirSync(stageDir, { recursive: true });

  const entriesToInclude = [
    'dist',
    'server.ts',
    'server',
    'database',
    'src',
    'public',
    'package.json',
    'tsconfig.json',
    'vite.config.ts',
    '.env.example',
    'HOSTINGER_KURULUM.md',
    'README.md',
    'deploy',
  ];

  for (const rel of entriesToInclude) {
    const srcPath = path.join(ROOT_DIR, rel);
    if (fs.existsSync(srcPath)) {
      fs.cpSync(srcPath, path.join(stageDir, rel), { recursive: true, force: true });
    }
  }

  const zipPath = path.join(RELEASE_DIR, 'tarland-hostinger-mysql.zip');
  const tarPath = path.join(RELEASE_DIR, 'tarland-hostinger-mysql.tar.gz');
  if (fs.existsSync(zipPath)) fs.unlinkSync(zipPath);
  if (fs.existsSync(tarPath)) fs.unlinkSync(tarPath);

  const zipCheck = spawnSync('zip', ['-v'], { stdio: 'ignore' });
  if (zipCheck.status === 0) {
    execFileSync('zip', ['-r', '-q', zipPath, '.'], { cwd: stageDir, stdio: 'inherit' });
    fs.rmSync(stageDir, { recursive: true, force: true });
    return { archivePath: zipPath, format: 'zip' };
  }

  const tarCheck = spawnSync('tar', ['--version'], { stdio: 'ignore' });
  if (tarCheck.status === 0) {
    execFileSync('tar', ['-czf', tarPath, '-C', stageDir, '.'], { stdio: 'inherit' });
    fs.rmSync(stageDir, { recursive: true, force: true });
    return { archivePath: tarPath, format: 'tar.gz' };
  }

  throw new Error('Arşiv oluşturmak için sistemde "zip" veya "tar" bulunamadı.');
}

function deployToTargetDir(targetDir, envCfg) {
  const resolvedTarget = path.resolve(targetDir);
  if (resolvedTarget === '/' || resolvedTarget === ROOT_DIR) {
    throw new Error(`Güvenlik engeli: Geçersiz hedef dizin (${resolvedTarget}).`);
  }

  fs.mkdirSync(resolvedTarget, { recursive: true });

  const items = ['dist', 'server.ts', 'server', 'database', 'src', 'public', 'package.json', 'tsconfig.json', 'vite.config.ts', '.env.example'];
  for (const rel of items) {
    const src = path.join(ROOT_DIR, rel);
    if (fs.existsSync(src)) {
      fs.cpSync(src, path.join(resolvedTarget, rel), { recursive: true, force: true });
    }
  }

  if (envCfg.mysqlDb && envCfg.mysqlUser) {
    writeSecureEnvFile(resolvedTarget, envCfg);
    console.log(`  ✓ .env dosyası 0600 izniyle hedef dizinde oluşturuldu.`);
  }

  return resolvedTarget;
}

function printHelp() {
  console.log(`
Tarland Travel — Hostinger MySQL Kurulum, Migration & Paketleme Aracı

Kullanım:
  node deploy/hostinger-install.mjs [seçenekler]

Seçenekler:
  --domain <alan-adi>       Alan adı (örn: tarlandtravel.az)
  --mysql-host <host>       MySQL sunucusu (varsayılan: localhost)
  --mysql-port <port>       MySQL portu (varsayılan: 3306)
  --mysql-db <veritabani>   Hostinger MySQL veritabanı adı
  --mysql-user <kullanici>  Hostinger MySQL kullanıcı adı
  --mysql-password <sifre>  Hostinger MySQL şifresi
  --admin-email <eposta>    İlk Super Admin e-posta adresi
  --admin-password <sifre>  İlk Super Admin şifresi (min. 8 karakter)
  --migrate-only            Sadece MySQL şemasını (database/schema.sql) uygular
  --package, -p             Hostinger için tam Node.js + MySQL paketi oluşturur (release/)
  --target <dizin>          Uygulamayı doğrudan hedef dizine kopyalar
  --skip-install            npm install adımını atlar
  --skip-tests              Birim testlerini atlar
  --yes, -y                 Etkileşimli soruları atlar
`);
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) {
    printHelp();
    return;
  }

  console.log('===================================================================');
  console.log('  Tarland Travel — Hostinger MySQL Otomatik Kurulum & Paketleyici');
  console.log('===================================================================');

  logStep('1/6', 'Sistem ve MySQL şema dosyaları doğrulanıyor...');
  const majorNode = Number(process.versions.node.split('.')[0]);
  if (majorNode < 20) {
    throw new Error(`Node.js 20+ gereklidir. Mevcut sürüm: v${process.versions.node}`);
  }
  if (!fs.existsSync(SCHEMA_SQL_PATH)) {
    throw new Error('database/schema.sql bulunamadı.');
  }
  console.log(`  ✓ Node.js v${process.versions.node}`);
  console.log('  ✓ MySQL Şeması: database/schema.sql (utf8mb4_unicode_ci)');

  let domain = opts.domain ? normalizeDomain(opts.domain) : '';
  let mysqlHost = opts.mysqlHost;
  let mysqlPort = opts.mysqlPort || '3306';
  let mysqlDb = opts.mysqlDb;
  let mysqlUser = opts.mysqlUser;
  let mysqlPassword = opts.mysqlPassword;
  let adminEmail = opts.adminEmail;
  let adminPassword = opts.adminPassword;
  let targetDir = opts.target;
  let shouldPackage = opts.packageZip;

  if (!opts.yes && input.isTTY) {
    const rl = readline.createInterface({ input, output });
    try {
      if (!domain) {
        const ans = await rl.question('\nHostinger alan adınız (örn: tarlandtravel.az): ');
        if (ans.trim()) domain = normalizeDomain(ans);
      }
      if (!mysqlDb) {
        const configureDb = await rl.question('MySQL bilgilerini şimdi girip .env ve tabloları oluşturmak ister misiniz? (e/h): ');
        if (configureDb.trim().toLowerCase() === 'e' || configureDb.trim().toLowerCase() === 'y') {
          mysqlHost = (await rl.question('  MYSQL_HOST (varsayılan localhost): ')).trim() || 'localhost';
          mysqlPort = (await rl.question('  MYSQL_PORT (varsayılan 3306): ')).trim() || '3306';
          mysqlDb = (await rl.question('  MYSQL_DATABASE (örn: u123456_tarland): ')).trim();
          mysqlUser = (await rl.question('  MYSQL_USER (örn: u123456_admin): ')).trim();
          mysqlPassword = (await rl.question('  MYSQL_PASSWORD: ')).trim();
          adminEmail = (await rl.question('  İlk Super Admin E-posta (örn: admin@tarlandtravel.az): ')).trim();
          adminPassword = (await rl.question('  İlk Super Admin Şifre (min. 8 karakter): ')).trim();
        }
      }
      if (!opts.migrateOnly && !targetDir && !shouldPackage) {
        shouldPackage = true;
      }
    } finally {
      rl.close();
    }
  } else if (!opts.migrateOnly && !targetDir && !shouldPackage) {
    shouldPackage = true;
  }

  // If migrate-only mode
  if (opts.migrateOnly) {
    await import('dotenv/config');
    logStep('2/2', 'MySQL veritabanı bağlantısı ve şema kurulumu çalıştırılıyor...');
    const effectiveDb = mysqlDb || process.env.MYSQL_DATABASE;
    const effectiveUser = mysqlUser || process.env.MYSQL_USER;
    if (!effectiveDb || !effectiveUser) {
      throw new Error('MySQL migration için .env içinde MYSQL_DATABASE ve MYSQL_USER tanımlı olmalıdır.');
    }
    await testAndMigrateMysql({
      mysqlHost: mysqlHost || process.env.MYSQL_HOST || 'localhost',
      mysqlPort: mysqlPort || process.env.MYSQL_PORT || '3306',
      mysqlDb: effectiveDb,
      mysqlUser: effectiveUser,
      mysqlPassword: mysqlPassword || process.env.MYSQL_PASSWORD || '',
      adminEmail: adminEmail || process.env.ADMIN_EMAIL || '',
      adminPassword: adminPassword || process.env.ADMIN_PASSWORD || '',
    });
    console.log('\n✓ MySQL tabloları başarıyla oluşturuldu!\n');
    return;
  }

  // Step 2: Update SEO domain files
  logStep('2/6', 'SEO dosyaları (sitemap.xml & robots.txt) kontrol ediliyor...');
  if (domain) {
    if (!DOMAIN_REGEX.test(domain)) {
      throw new Error(`Geçersiz alan adı formatı: "${domain}".`);
    }
    updateSeoDomainFiles(domain);
    console.log(`  ✓ Alan adı güncellendi: https://${domain}`);
  } else {
    console.log('  ✓ Mevcut sitemap.xml ve robots.txt korundu.');
  }

  // Step 3: Dependencies
  logStep('3/6', 'Bağımlılıklar kontrol ediliyor...');
  if (opts.skipInstall && fs.existsSync(path.join(ROOT_DIR, 'node_modules'))) {
    console.log('  ✓ --skip-install aktif, mevcut node_modules kullanılıyor.');
  } else {
    const hasLock = fs.existsSync(path.join(ROOT_DIR, 'package-lock.json'));
    runCommand('npm', [hasLock ? 'ci' : 'install'], 'Paket kurulumu');
  }

  // Step 4: Tests & Lint
  logStep('4/6', 'Birim testleri ve TypeScript kontrolleri çalıştırılıyor...');
  if (!opts.skipTests) {
    runCommand(
      'npx',
      [
        'tsx',
        '--test',
        'server/auth.test.ts',
        'server/commerceIntegration.test.ts',
        'server/installer.test.ts',
        'src/utils/commerceLogic.test.ts',
        'src/utils/siteBranding.test.ts',
        'src/utils/tarlandLogic.test.ts',
      ],
      'Birim ve entegrasyon testleri'
    );
  }
  runCommand('npm', ['run', 'lint'], 'TypeScript kontrolü');

  // Step 5: Production build
  logStep('5/6', 'Production paketi derleniyor (dist/)...');
  runCommand('npm', ['run', 'build'], 'Vite build');
  verifyBuildArtifacts();

  // Optional live MySQL migration when credentials provided
  if (mysqlDb && mysqlUser) {
    logStep('5.5/6', 'MySQL .env oluşturuluyor ve şema uygulanıyor...');
    if (!targetDir) {
      writeSecureEnvFile(ROOT_DIR, {
        domain,
        mysqlHost,
        mysqlPort,
        mysqlDb,
        mysqlUser,
        mysqlPassword,
        adminEmail,
        adminPassword,
      });
      console.log('  ✓ .env dosyası 0600 izniyle oluşturuldu.');
    }
    await testAndMigrateMysql({
      mysqlHost,
      mysqlPort,
      mysqlDb,
      mysqlUser,
      mysqlPassword,
      adminEmail,
      adminPassword,
    });
  }

  // Step 6: Package or Deploy
  logStep('6/6', 'Hostinger MySQL dağıtım çıktısı hazırlanıyor...');
  let archiveResult = null;
  let deployedPath = null;

  if (shouldPackage) {
    archiveResult = createReleaseArchive();
    const sizeMb = (fs.statSync(archiveResult.archivePath).size / (1024 * 1024)).toFixed(2);
    console.log(
      `  ✓ Hostinger paketi oluşturuldu: ${path.relative(ROOT_DIR, archiveResult.archivePath)} (${sizeMb} MB)`
    );
  }

  if (targetDir) {
    deployedPath = deployToTargetDir(targetDir, {
      domain,
      mysqlHost,
      mysqlPort,
      mysqlDb,
      mysqlUser,
      mysqlPassword,
      adminEmail,
      adminPassword,
    });
    console.log(`  ✓ Dosyalar hedef dizine kopyalandı: ${deployedPath}`);
  }

  console.log('\n===================================================================');
  console.log('  HOSTINGER MYSQL KURULUM / PAKETLEME TAMAMLANDI!');
  console.log('===================================================================');
  if (archiveResult) {
    console.log(`  • Paket dosyası : ${path.relative(ROOT_DIR, archiveResult.archivePath)}`);
  }
  if (deployedPath) {
    console.log(`  • Yayın dizini  : ${deployedPath}`);
  }
  console.log('  • SQL Şeması    : database/schema.sql (phpMyAdmin veya npm run db:migrate ile)');
  console.log('  • Başlatma      : npm start (Express + MySQL + dist/)');
  console.log('  • Detaylı kılavuz: HOSTINGER_KURULUM.md\n');
}

main().catch((err) => {
  console.error(`\n[HATA] ${err.message}`);
  process.exit(1);
});
