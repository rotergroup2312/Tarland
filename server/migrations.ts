import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Pool, RowDataPacket } from 'mysql2/promise';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const MIGRATIONS_DIR = path.resolve(__dirname, '..', 'database', 'migrations');

function splitSqlStatements(sqlText: string): string[] {
  return sqlText
    .split(/;\s*(?:\r?\n|$)/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0 && !s.startsWith('--'));
}

export function listMigrationVersions(): string[] {
  if (!fs.existsSync(MIGRATIONS_DIR)) return [];
  const files = fs.readdirSync(MIGRATIONS_DIR);
  const versions = new Set<string>();
  for (const file of files) {
    if (file.endsWith('.up.sql')) {
      versions.add(file.slice(0, -'.up.sql'.length));
    }
  }
  return Array.from(versions).sort();
}

async function ensureMigrationsTable(pool: Pool): Promise<void> {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      version VARCHAR(64) NOT NULL PRIMARY KEY,
      applied_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
}

async function columnExists(pool: Pool, table: string, column: string): Promise<boolean> {
  const [rows] = await pool.execute<RowDataPacket[]>(
    `SELECT COUNT(*) AS cnt
     FROM INFORMATION_SCHEMA.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?`,
    [table, column]
  );
  return Number(rows[0]?.cnt ?? 0) > 0;
}

export async function runMigrationsUp(pool: Pool): Promise<string[]> {
  await ensureMigrationsTable(pool);
  const [rows] = await pool.execute<RowDataPacket[]>('SELECT version FROM schema_migrations');
  const applied = new Set(rows.map((r) => String(r.version)));
  const newlyApplied: string[] = [];

  for (const version of listMigrationVersions()) {
    if (applied.has(version)) continue;

    // Safe additive guard for ALTER TABLE ADD COLUMN on tours.available_spots
    if (version === '001_add_tour_available_spots') {
      const exists = await columnExists(pool, 'tours', 'available_spots');
      if (!exists) {
        const sql = fs.readFileSync(path.join(MIGRATIONS_DIR, `${version}.up.sql`), 'utf8');
        for (const stmt of splitSqlStatements(sql)) {
          await pool.query(stmt);
        }
      }
    } else {
      const sql = fs.readFileSync(path.join(MIGRATIONS_DIR, `${version}.up.sql`), 'utf8');
      for (const stmt of splitSqlStatements(sql)) {
        await pool.query(stmt);
      }
    }

    await pool.execute('INSERT IGNORE INTO schema_migrations (version) VALUES (?)', [version]);
    newlyApplied.push(version);
  }

  return newlyApplied;
}

export async function runMigrationsDown(pool: Pool, steps = 1): Promise<string[]> {
  await ensureMigrationsTable(pool);
  const [rows] = await pool.execute<RowDataPacket[]>(
    'SELECT version FROM schema_migrations ORDER BY version DESC'
  );
  const applied = rows.map((r) => String(r.version)).slice(0, Math.max(1, steps));
  const rolledBack: string[] = [];

  for (const version of applied) {
    const downPath = path.join(MIGRATIONS_DIR, `${version}.down.sql`);
    if (!fs.existsSync(downPath)) continue;

    if (version === '001_add_tour_available_spots') {
      const exists = await columnExists(pool, 'tours', 'available_spots');
      if (exists) {
        const sql = fs.readFileSync(downPath, 'utf8');
        for (const stmt of splitSqlStatements(sql)) {
          await pool.query(stmt);
        }
      }
    } else {
      const sql = fs.readFileSync(downPath, 'utf8');
      for (const stmt of splitSqlStatements(sql)) {
        await pool.query(stmt);
      }
    }

    await pool.execute('DELETE FROM schema_migrations WHERE version = ?', [version]);
    rolledBack.push(version);
  }

  return rolledBack;
}
