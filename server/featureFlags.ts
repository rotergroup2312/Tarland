import type { NextFunction, Request, Response } from 'express';
import type { RowDataPacket } from 'mysql2/promise';
import type {
  FeatureFlagAuditLog,
  FeatureFlagKey,
  FeatureFlags,
} from '../src/types/tarland.ts';
import {
  DEFAULT_FEATURE_FLAGS,
  FEATURE_FLAG_KEYS,
  normalizeFeatureFlags,
} from '../src/utils/commerceLogic.ts';
import { createSafeId } from '../src/utils/tarlandLogic.ts';
import { getActivePool, getMemoryStore } from './db.ts';

const FLAGS_CACHE_TTL_MS = 30_000;

let cachedFlags: { value: FeatureFlags; expiresAt: number } | null = null;

export function invalidateFeatureFlagsCache(): void {
  cachedFlags = null;
}

export async function getFeatureFlags(): Promise<FeatureFlags> {
  const now = Date.now();
  if (cachedFlags && now < cachedFlags.expiresAt) {
    return { ...cachedFlags.value };
  }

  const pool = getActivePool();
  if (!pool) {
    const store = getMemoryStore();
    const normalized = normalizeFeatureFlags(store.featureFlags);
    cachedFlags = { value: normalized, expiresAt: now + FLAGS_CACHE_TTL_MS };
    return { ...normalized };
  }

  const [rows] = await pool.execute<RowDataPacket[]>(
    "SELECT data_json FROM cms_kv WHERE doc_key = 'feature_flags' LIMIT 1"
  );

  let flags: FeatureFlags = { ...DEFAULT_FEATURE_FLAGS };
  if (rows.length > 0) {
    const raw = rows[0].data_json;
    const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
    flags = normalizeFeatureFlags(parsed);
  } else {
    await pool.execute(
      `INSERT IGNORE INTO cms_kv (doc_key, data_json) VALUES ('feature_flags', ?)`,
      [JSON.stringify(flags)]
    );
  }

  cachedFlags = { value: flags, expiresAt: now + FLAGS_CACHE_TTL_MS };
  return { ...flags };
}

export async function listFeatureFlagAuditLogs(limit = 50): Promise<FeatureFlagAuditLog[]> {
  const safeLimit = Math.max(1, Math.min(200, Math.floor(limit)));
  const pool = getActivePool();
  if (!pool) {
    return getMemoryStore().featureFlagAuditLogs.slice(0, safeLimit);
  }

  const [rows] = await pool.execute<RowDataPacket[]>(
    `SELECT id, flag_key, old_value, new_value, changed_by_uid, changed_by_email, changed_by_role, created_at
     FROM feature_flag_audit_logs
     ORDER BY created_at DESC
     LIMIT ${safeLimit}`
  );

  return rows.map((r) => ({
    id: String(r.id),
    flagKey: String(r.flag_key) as FeatureFlagKey,
    oldValue: Boolean(r.old_value),
    newValue: Boolean(r.new_value),
    changedByUid: String(r.changed_by_uid),
    changedByEmail: String(r.changed_by_email),
    changedByRole: String(r.changed_by_role),
    createdAt: r.created_at instanceof Date ? r.created_at.toISOString() : String(r.created_at),
  }));
}

export async function updateFeatureFlagsWithAudit(
  patch: Partial<FeatureFlags>,
  actor: { uid: string; email: string; role: string }
): Promise<{ flags: FeatureFlags; auditLogs: FeatureFlagAuditLog[] }> {
  invalidateFeatureFlagsCache();
  const current = await getFeatureFlags();

  const next: FeatureFlags = {
    cartEnabled: typeof patch.cartEnabled === 'boolean' ? patch.cartEnabled : current.cartEnabled,
    cardPaymentEnabled:
      typeof patch.cardPaymentEnabled === 'boolean'
        ? patch.cardPaymentEnabled
        : current.cardPaymentEnabled,
    wishlistEnabled:
      typeof patch.wishlistEnabled === 'boolean' ? patch.wishlistEnabled : current.wishlistEnabled,
    loadingScreenEnabled:
      typeof patch.loadingScreenEnabled === 'boolean'
        ? patch.loadingScreenEnabled
        : current.loadingScreenEnabled,
  };

  const nowIso = new Date().toISOString();
  const newLogs: FeatureFlagAuditLog[] = [];
  for (const key of FEATURE_FLAG_KEYS) {
    if (current[key] !== next[key]) {
      newLogs.push({
        id: createSafeId('ffa'),
        flagKey: key,
        oldValue: current[key],
        newValue: next[key],
        changedByUid: actor.uid,
        changedByEmail: actor.email,
        changedByRole: actor.role,
        createdAt: nowIso,
      });
    }
  }

  const pool = getActivePool();
  if (!pool) {
    const store = getMemoryStore();
    store.featureFlags = { ...next };
    if (newLogs.length > 0) {
      store.featureFlagAuditLogs = [...newLogs, ...store.featureFlagAuditLogs].slice(0, 200);
    }
  } else {
    await pool.execute(
      `INSERT INTO cms_kv (doc_key, data_json) VALUES ('feature_flags', ?)
       ON DUPLICATE KEY UPDATE data_json = VALUES(data_json)`,
      [JSON.stringify(next)]
    );
    for (const log of newLogs) {
      await pool.execute(
        `INSERT INTO feature_flag_audit_logs
         (id, flag_key, old_value, new_value, changed_by_uid, changed_by_email, changed_by_role)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          log.id,
          log.flagKey,
          log.oldValue ? 1 : 0,
          log.newValue ? 1 : 0,
          log.changedByUid,
          log.changedByEmail,
          log.changedByRole,
        ]
      );
    }
  }

  invalidateFeatureFlagsCache();
  cachedFlags = { value: next, expiresAt: Date.now() + FLAGS_CACHE_TTL_MS };
  const auditLogs = await listFeatureFlagAuditLogs(50);
  return { flags: next, auditLogs };
}

export function requireFeatureFlag(flagKey: FeatureFlagKey) {
  return async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const flags = await getFeatureFlags();
      if (!flags[flagKey]) {
        res.status(403).json({
          error: 'Bu funksiya hazırda admin panelindən deaktiv edilib.',
          code: 'FEATURE_DISABLED',
          flag: flagKey,
        });
        return;
      }
      next();
    } catch (err) {
      console.error('[FeatureFlags] check failed:', err);
      res.status(503).json({ error: 'Funksiya statusu yoxlanılarkən xəta baş verdi.' });
    }
  };
}
