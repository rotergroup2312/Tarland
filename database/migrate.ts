import 'dotenv/config';
import mysql from 'mysql2/promise';
import { runMigrationsDown, runMigrationsUp } from '../server/migrations.ts';

async function main() {
  const command = process.argv[2] || 'up';
  const stepsArg = Number(process.argv[3] || 1);

  if (!process.env.MYSQL_HOST?.trim() || !process.env.MYSQL_DATABASE?.trim() || !process.env.MYSQL_USER?.trim()) {
    console.error('[Migrate] MYSQL_HOST, MYSQL_DATABASE və MYSQL_USER mühit dəyişənləri tələb olunur.');
    process.exit(1);
  }

  const pool = mysql.createPool({
    host: process.env.MYSQL_HOST.trim(),
    port: Number(process.env.MYSQL_PORT || 3306),
    database: process.env.MYSQL_DATABASE.trim(),
    user: process.env.MYSQL_USER.trim(),
    password: process.env.MYSQL_PASSWORD || '',
    charset: 'utf8mb4',
    multipleStatements: false,
    ssl: process.env.MYSQL_SSL === 'true' ? { rejectUnauthorized: true } : undefined,
  });

  try {
    if (command === 'down') {
      const rolledBack = await runMigrationsDown(pool, stepsArg);
      console.log('[Migrate DOWN] Geri alındı:', rolledBack.length ? rolledBack.join(', ') : 'heç nə');
    } else {
      const applied = await runMigrationsUp(pool);
      console.log('[Migrate UP] Tətbiq edildi:', applied.length ? applied.join(', ') : 'bütün miqrasiyalar aktualdır');
    }
  } finally {
    await pool.end();
  }
}

main().catch((err) => {
  console.error('[Migrate] Xəta:', err);
  process.exit(1);
});
