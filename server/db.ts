import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mysql, { type Pool, type RowDataPacket } from 'mysql2/promise';
import {
  SEED_CATEGORIES,
  SEED_COMMENTS,
  SEED_FAQS,
  SEED_INQUIRIES,
  SEED_MEDIA,
  SEED_ORDERS,
  SEED_PACKAGES,
  SEED_PAGE_BLOCKS,
  SEED_POSTS,
  SEED_SERVICES,
  SEED_SETTINGS,
  SEED_STAFF,
  SEED_TEAM,
  SEED_TESTIMONIALS,
  SEED_TOURS,
} from '../src/data/seedData.ts';
import type {
  BlogComment,
  BlogPost,
  Category,
  CheckoutOrder,
  CustomerUser,
  FaqItem,
  FeatureFlagAuditLog,
  FeatureFlags,
  InquiryItem,
  InquiryStatus,
  Locale,
  MediaAsset,
  NewsletterSub,
  OrderStatus,
  PageBlocks,
  PaymentTransaction,
  RawCartItemInput,
  ServiceItem,
  SiteSettings,
  StaffProfile,
  StaffRole,
  TeamMember,
  Testimonial,
  Tour,
  TourPackage,
  WhatsAppOrder,
} from '../src/types/tarland.ts';
import { DEFAULT_FEATURE_FLAGS } from '../src/utils/commerceLogic.ts';
import { runMigrationsUp } from './migrations.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SCHEMA_SQL_PATH = path.resolve(__dirname, '..', 'database', 'schema.sql');

export interface StaffUserRecord extends StaffProfile {
  passwordHash: string;
}

export interface CustomerRecord extends CustomerUser {
  passwordHash: string;
}

export interface MemoryCartRecord {
  id: string;
  customerId?: string | null;
  guestSessionId?: string | null;
  status: 'active' | 'converted';
  items: Array<RawCartItemInput & { id: string }>;
  updatedAt: string;
}

export interface MemoryStore {
  users: StaffUserRecord[];
  categories: Category[];
  tours: Tour[];
  packages: TourPackage[];
  services: ServiceItem[];
  posts: BlogPost[];
  testimonials: Testimonial[];
  faqs: FaqItem[];
  team: TeamMember[];
  media: MediaAsset[];
  pageBlocks: PageBlocks;
  settings: SiteSettings;
  orders: WhatsAppOrder[];
  inquiries: InquiryItem[];
  subscribers: NewsletterSub[];
  comments: BlogComment[];
  featureFlags: FeatureFlags;
  featureFlagAuditLogs: FeatureFlagAuditLog[];
  customers: CustomerRecord[];
  wishlists: Map<string, string[]>;
  carts: Map<string, MemoryCartRecord>;
  checkoutOrders: CheckoutOrder[];
  paymentTransactions: PaymentTransaction[];
  stripeWebhookEvents: Set<string>;
}

function createInitialMemoryStore(): MemoryStore {
  return {
    users: [],
    categories: structuredClone(SEED_CATEGORIES),
    tours: structuredClone(SEED_TOURS),
    packages: structuredClone(SEED_PACKAGES),
    services: structuredClone(SEED_SERVICES),
    posts: structuredClone(SEED_POSTS),
    testimonials: structuredClone(SEED_TESTIMONIALS),
    faqs: structuredClone(SEED_FAQS),
    team: structuredClone(SEED_TEAM),
    media: structuredClone(SEED_MEDIA),
    pageBlocks: structuredClone(SEED_PAGE_BLOCKS),
    settings: structuredClone(SEED_SETTINGS),
    orders: structuredClone(SEED_ORDERS),
    inquiries: structuredClone(SEED_INQUIRIES),
    subscribers: [
      { id: 'sub-1', email: 'leyla.m@example.az', locale: 'az', createdAt: '2026-04-15T09:00:00Z' },
    ],
    comments: structuredClone(SEED_COMMENTS),
    featureFlags: { ...DEFAULT_FEATURE_FLAGS },
    featureFlagAuditLogs: [],
    customers: [],
    wishlists: new Map<string, string[]>(),
    carts: new Map<string, MemoryCartRecord>(),
    checkoutOrders: [],
    paymentTransactions: [],
    stripeWebhookEvents: new Set<string>(),
  };
}

let pool: Pool | null = null;
let mysqlConnected = false;
let initAttempted = false;
const memoryStore: MemoryStore = createInitialMemoryStore();

function isMysqlConfigured(): boolean {
  return Boolean(
    process.env.MYSQL_HOST?.trim() &&
      process.env.MYSQL_DATABASE?.trim() &&
      process.env.MYSQL_USER?.trim()
  );
}

function parseJsonColumn<T>(raw: unknown): T {
  if (typeof raw === 'string') return JSON.parse(raw) as T;
  return raw as T;
}

function toIso(raw: unknown): string {
  if (!raw) return new Date().toISOString();
  if (raw instanceof Date) return raw.toISOString();
  return String(raw);
}

export async function initDatabase(): Promise<{ dbMode: 'mysql' | 'memory'; mysqlConnected: boolean }> {
  if (initAttempted) {
    return { dbMode: mysqlConnected ? 'mysql' : 'memory', mysqlConnected };
  }
  initAttempted = true;

  if (!isMysqlConfigured()) {
    console.log('[DB] MYSQL_HOST/MYSQL_DATABASE təyin edilməyib — lokal yaddaş önizləmə rejimi aktivdir.');
    return { dbMode: 'memory', mysqlConnected: false };
  }

  try {
    pool = mysql.createPool({
      host: process.env.MYSQL_HOST!.trim(),
      port: Number(process.env.MYSQL_PORT || 3306),
      database: process.env.MYSQL_DATABASE!.trim(),
      user: process.env.MYSQL_USER!.trim(),
      password: process.env.MYSQL_PASSWORD || '',
      charset: 'utf8mb4',
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      multipleStatements: false,
      ssl: process.env.MYSQL_SSL === 'true' ? { rejectUnauthorized: true } : undefined,
    });

    await pool.query('SELECT 1');
    mysqlConnected = true;
    await applySchemaSql(pool);
    await runMigrationsUp(pool);
    await seedMysqlIfEmpty(pool);
    console.log(`[DB] MySQL bağlantısı uğurludur (${process.env.MYSQL_HOST}/${process.env.MYSQL_DATABASE}).`);
    return { dbMode: 'mysql', mysqlConnected: true };
  } catch (err) {
    console.error('[DB] MySQL bağlantısı alınmadı, lokal önizləmə rejiminə keçildi:', (err as Error).message);
    pool = null;
    mysqlConnected = false;
    return { dbMode: 'memory', mysqlConnected: false };
  }
}

export async function reinitializeDatabaseFromEnv(): Promise<{
  dbMode: 'mysql' | 'memory';
  mysqlConnected: boolean;
}> {
  if (pool) {
    try {
      await pool.end();
    } catch {
      // ignore pool close errors during reload
    }
  }
  pool = null;
  mysqlConnected = false;
  initAttempted = false;
  return initDatabase();
}

export async function applySchemaSql(targetPool: Pool): Promise<void> {
  const sqlText = fs.readFileSync(SCHEMA_SQL_PATH, 'utf8');
  const statements = sqlText
    .split(/;\s*(?:\r?\n|$)/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0 && !s.startsWith('--'));

  for (const stmt of statements) {
    await targetPool.query(stmt);
  }
}

export async function seedMysqlIfEmpty(targetPool: Pool): Promise<void> {
  const [rows] = await targetPool.execute<RowDataPacket[]>('SELECT COUNT(*) AS cnt FROM tours');
  const count = Number(rows[0]?.cnt ?? 0);
  if (count > 0) return;
  await syncAllSeedToMysql(targetPool);
}

export async function syncAllSeedToMysql(targetPool?: Pool): Promise<void> {
  const activePool = targetPool || pool;
  if (!activePool) return;

  for (const c of SEED_CATEGORIES) {
    await activePool.execute(
      `INSERT INTO categories (id, slug, status, is_deleted, data_json)
       VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE slug = VALUES(slug), status = VALUES(status), is_deleted = VALUES(is_deleted), data_json = VALUES(data_json)`,
      [c.id, c.slug, c.status, c.isDeleted ? 1 : 0, JSON.stringify(c)]
    );
  }

  for (const t of SEED_TOURS) {
    await activePool.execute(
      `INSERT INTO tours (id, slug, code, category_id, price, duration_days, hotel_stars, featured, status, is_deleted, data_json)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE slug = VALUES(slug), price = VALUES(price), status = VALUES(status), is_deleted = VALUES(is_deleted), data_json = VALUES(data_json)`,
      [
        t.id,
        t.slug,
        t.code,
        t.categoryId,
        t.price,
        t.durationDays,
        t.hotelStars,
        t.featured ? 1 : 0,
        t.status,
        t.isDeleted ? 1 : 0,
        JSON.stringify(t),
      ]
    );
  }

  for (const p of SEED_PACKAGES) {
    await activePool.execute(
      `INSERT INTO tour_packages (id, slug, code, category_id, price, duration_days, featured, status, is_deleted, data_json)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE slug = VALUES(slug), price = VALUES(price), status = VALUES(status), is_deleted = VALUES(is_deleted), data_json = VALUES(data_json)`,
      [
        p.id,
        p.slug,
        p.code,
        p.categoryId,
        p.price,
        p.durationDays,
        p.featured ? 1 : 0,
        p.status,
        p.isDeleted ? 1 : 0,
        JSON.stringify(p),
      ]
    );
  }

  for (const s of SEED_SERVICES) {
    await activePool.execute(
      `INSERT INTO services (id, slug, status, is_deleted, data_json)
       VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE slug = VALUES(slug), status = VALUES(status), is_deleted = VALUES(is_deleted), data_json = VALUES(data_json)`,
      [s.id, s.slug, s.status, s.isDeleted ? 1 : 0, JSON.stringify(s)]
    );
  }

  for (const post of SEED_POSTS) {
    await activePool.execute(
      `INSERT INTO posts (id, slug, category_id, published_at, status, is_deleted, data_json)
       VALUES (?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE slug = VALUES(slug), status = VALUES(status), is_deleted = VALUES(is_deleted), data_json = VALUES(data_json)`,
      [post.id, post.slug, post.categoryId, post.publishedAt, post.status, post.isDeleted ? 1 : 0, JSON.stringify(post)]
    );
  }

  for (const item of SEED_TESTIMONIALS) {
    await activePool.execute(
      `INSERT INTO testimonials (id, data_json) VALUES (?, ?)
       ON DUPLICATE KEY UPDATE data_json = VALUES(data_json)`,
      [item.id, JSON.stringify(item)]
    );
  }

  for (const faq of SEED_FAQS) {
    await activePool.execute(
      `INSERT INTO faqs (id, category, data_json) VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE category = VALUES(category), data_json = VALUES(data_json)`,
      [faq.id, faq.category, JSON.stringify(faq)]
    );
  }

  for (const member of SEED_TEAM) {
    await activePool.execute(
      `INSERT INTO team_members (id, data_json) VALUES (?, ?)
       ON DUPLICATE KEY UPDATE data_json = VALUES(data_json)`,
      [member.id, JSON.stringify(member)]
    );
  }

  for (const med of SEED_MEDIA) {
    await activePool.execute(
      `INSERT INTO media_assets (id, title, url, alt_text, category, created_at)
       VALUES (?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE title = VALUES(title), url = VALUES(url), alt_text = VALUES(alt_text)`,
      [med.id, med.title, med.url, med.alt, med.category, med.createdAt]
    );
  }

  await activePool.execute(
    `INSERT INTO cms_kv (doc_key, data_json) VALUES ('settings', ?)
     ON DUPLICATE KEY UPDATE data_json = VALUES(data_json)`,
    [JSON.stringify(SEED_SETTINGS)]
  );
  await activePool.execute(
    `INSERT INTO cms_kv (doc_key, data_json) VALUES ('page_blocks', ?)
     ON DUPLICATE KEY UPDATE data_json = VALUES(data_json)`,
    [JSON.stringify(SEED_PAGE_BLOCKS)]
  );
}

export function getDbStatus() {
  return {
    dbMode: mysqlConnected ? ('mysql' as const) : ('memory' as const),
    mysqlConnected,
  };
}

export function getActivePool(): Pool | null {
  return pool && mysqlConnected ? pool : null;
}

export function getMemoryStore(): MemoryStore {
  return memoryStore;
}

// ==================== AUTH & STAFF USERS ====================
export async function countAdminUsers(): Promise<number> {
  if (pool && mysqlConnected) {
    const [rows] = await pool.execute<RowDataPacket[]>('SELECT COUNT(*) AS cnt FROM users WHERE active = 1');
    return Number(rows[0]?.cnt ?? 0);
  }
  return memoryStore.users.filter((u) => u.active).length;
}

export async function findStaffByEmail(email: string): Promise<StaffUserRecord | null> {
  const normalized = email.trim().toLowerCase();
  if (pool && mysqlConnected) {
    const [rows] = await pool.execute<RowDataPacket[]>(
      'SELECT uid, email, full_name, password_hash, role, active, created_at FROM users WHERE email = ? LIMIT 1',
      [normalized]
    );
    if (rows.length === 0) return null;
    const r = rows[0];
    return {
      uid: String(r.uid),
      email: String(r.email),
      fullName: String(r.full_name),
      passwordHash: String(r.password_hash),
      role: r.role as StaffRole,
      active: Boolean(r.active),
      createdAt: toIso(r.created_at),
    };
  }
  return memoryStore.users.find((u) => u.email.toLowerCase() === normalized) || null;
}

export async function upsertStaffUser(record: StaffUserRecord): Promise<StaffProfile> {
  const normalizedEmail = record.email.trim().toLowerCase();
  if (pool && mysqlConnected) {
    await pool.execute(
      `INSERT INTO users (uid, email, full_name, password_hash, role, active)
       VALUES (?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE full_name = VALUES(full_name), password_hash = VALUES(password_hash), role = VALUES(role), active = VALUES(active)`,
      [record.uid, normalizedEmail, record.fullName, record.passwordHash, record.role, record.active ? 1 : 0]
    );
  } else {
    const idx = memoryStore.users.findIndex(
      (u) => u.uid === record.uid || u.email.toLowerCase() === normalizedEmail
    );
    const next: StaffUserRecord = { ...record, email: normalizedEmail };
    if (idx >= 0) memoryStore.users[idx] = next;
    else memoryStore.users.unshift(next);
  }
  const { passwordHash: _omitted, ...publicProfile } = record;
  return { ...publicProfile, email: normalizedEmail };
}

export async function listStaffProfiles(): Promise<StaffProfile[]> {
  if (pool && mysqlConnected) {
    const [rows] = await pool.execute<RowDataPacket[]>(
      'SELECT uid, email, full_name, role, active, created_at FROM users ORDER BY created_at DESC'
    );
    return rows.map((r) => ({
      uid: String(r.uid),
      email: String(r.email),
      fullName: String(r.full_name),
      role: r.role as StaffRole,
      active: Boolean(r.active),
      createdAt: toIso(r.created_at),
    }));
  }
  const profiles = memoryStore.users.map(({ passwordHash: _h, ...p }) => p);
  const envEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase() || '';
  if (profiles.length === 0 && envEmail && !envEmail.includes('dummy')) {
    return [
      {
        uid: 'env-super-admin',
        email: envEmail,
        fullName: 'Super Admin (.env)',
        role: 'super_admin',
        active: true,
        createdAt: new Date().toISOString(),
      },
    ];
  }
  return profiles;
}

// ==================== PUBLIC & ADMIN BOOTSTRAP ====================
export async function getPublicBootstrap() {
  if (!pool || !mysqlConnected) {
    return {
      categories: memoryStore.categories.filter((c) => !c.isDeleted && c.status === 'published'),
      tours: memoryStore.tours.filter((t) => !t.isDeleted && t.status === 'published'),
      packages: memoryStore.packages.filter((p) => !p.isDeleted && p.status === 'published'),
      services: memoryStore.services.filter((s) => !s.isDeleted && s.status === 'published'),
      posts: memoryStore.posts.filter((p) => !p.isDeleted && p.status === 'published'),
      testimonials: memoryStore.testimonials,
      faqs: memoryStore.faqs,
      team: memoryStore.team,
      pageBlocks: memoryStore.pageBlocks,
      settings: memoryStore.settings,
      comments: memoryStore.comments.filter((c) => c.status === 'approved'),
    };
  }

  const [catRows] = await pool.execute<RowDataPacket[]>(
    "SELECT data_json FROM categories WHERE is_deleted = 0 AND status = 'published'"
  );
  const [tourRows] = await pool.execute<RowDataPacket[]>(
    "SELECT available_spots, data_json FROM tours WHERE is_deleted = 0 AND status = 'published'"
  );
  const [pkgRows] = await pool.execute<RowDataPacket[]>(
    "SELECT data_json FROM tour_packages WHERE is_deleted = 0 AND status = 'published'"
  );
  const [srvRows] = await pool.execute<RowDataPacket[]>(
    "SELECT data_json FROM services WHERE is_deleted = 0 AND status = 'published'"
  );
  const [postRows] = await pool.execute<RowDataPacket[]>(
    "SELECT data_json FROM posts WHERE is_deleted = 0 AND status = 'published' ORDER BY published_at DESC"
  );
  const [testRows] = await pool.execute<RowDataPacket[]>('SELECT data_json FROM testimonials');
  const [faqRows] = await pool.execute<RowDataPacket[]>('SELECT data_json FROM faqs');
  const [teamRows] = await pool.execute<RowDataPacket[]>('SELECT data_json FROM team_members');
  const [kvRows] = await pool.execute<RowDataPacket[]>('SELECT doc_key, data_json FROM cms_kv');
  const [cmtRows] = await pool.execute<RowDataPacket[]>(
    "SELECT id, post_id, author_name, body, status, created_at FROM blog_comments WHERE status = 'approved' ORDER BY created_at DESC"
  );

  const kvMap = new Map<string, unknown>();
  kvRows.forEach((r) => kvMap.set(String(r.doc_key), parseJsonColumn(r.data_json)));

  return {
    categories: catRows.map((r) => parseJsonColumn<Category>(r.data_json)),
    tours: tourRows.map((r) => {
      const t = parseJsonColumn<Tour>(r.data_json);
      if (r.available_spots !== null && r.available_spots !== undefined) {
        t.availableSpots = Number(r.available_spots);
      }
      return t;
    }),
    packages: pkgRows.map((r) => parseJsonColumn<TourPackage>(r.data_json)),
    services: srvRows.map((r) => parseJsonColumn<ServiceItem>(r.data_json)),
    posts: postRows.map((r) => parseJsonColumn<BlogPost>(r.data_json)),
    testimonials: testRows.map((r) => parseJsonColumn<Testimonial>(r.data_json)),
    faqs: faqRows.map((r) => parseJsonColumn<FaqItem>(r.data_json)),
    team: teamRows.map((r) => parseJsonColumn<TeamMember>(r.data_json)),
    pageBlocks: (kvMap.get('page_blocks') as PageBlocks) || SEED_PAGE_BLOCKS,
    settings: (kvMap.get('settings') as SiteSettings) || SEED_SETTINGS,
    comments: cmtRows.map((r) => ({
      id: String(r.id),
      postId: String(r.post_id),
      authorName: String(r.author_name),
      body: String(r.body),
      status: r.status as BlogComment['status'],
      createdAt: toIso(r.created_at),
    })),
  };
}

export async function getAdminBootstrap() {
  if (!pool || !mysqlConnected) {
    return {
      tours: memoryStore.tours,
      packages: memoryStore.packages,
      categories: memoryStore.categories,
      posts: memoryStore.posts,
      services: memoryStore.services,
      media: memoryStore.media,
      orders: memoryStore.orders,
      inquiries: memoryStore.inquiries,
      subscribers: memoryStore.subscribers,
      staffProfiles: await listStaffProfiles(),
    };
  }

  const [tourRows] = await pool.execute<RowDataPacket[]>(
    'SELECT available_spots, data_json FROM tours ORDER BY updated_at DESC'
  );
  const [pkgRows] = await pool.execute<RowDataPacket[]>('SELECT data_json FROM tour_packages ORDER BY updated_at DESC');
  const [catRows] = await pool.execute<RowDataPacket[]>('SELECT data_json FROM categories');
  const [postRows] = await pool.execute<RowDataPacket[]>('SELECT data_json FROM posts ORDER BY published_at DESC');
  const [srvRows] = await pool.execute<RowDataPacket[]>('SELECT data_json FROM services');
  const [mediaRows] = await pool.execute<RowDataPacket[]>(
    'SELECT id, title, url, alt_text, category, created_at FROM media_assets ORDER BY created_at DESC'
  );
  const [orderRows] = await pool.execute<RowDataPacket[]>(
    'SELECT * FROM orders ORDER BY created_at DESC'
  );
  const [inqRows] = await pool.execute<RowDataPacket[]>(
    'SELECT * FROM inquiries ORDER BY created_at DESC'
  );
  const [subRows] = await pool.execute<RowDataPacket[]>(
    'SELECT id, email, locale, created_at FROM newsletter_subscribers ORDER BY created_at DESC'
  );

  return {
    tours: tourRows.map((r) => {
      const t = parseJsonColumn<Tour>(r.data_json);
      if (r.available_spots !== null && r.available_spots !== undefined) {
        t.availableSpots = Number(r.available_spots);
      }
      return t;
    }),
    packages: pkgRows.map((r) => parseJsonColumn<TourPackage>(r.data_json)),
    categories: catRows.map((r) => parseJsonColumn<Category>(r.data_json)),
    posts: postRows.map((r) => parseJsonColumn<BlogPost>(r.data_json)),
    services: srvRows.map((r) => parseJsonColumn<ServiceItem>(r.data_json)),
    media: mediaRows.map((r) => ({
      id: String(r.id),
      title: String(r.title),
      url: String(r.url),
      alt: String(r.alt_text),
      category: String(r.category),
      createdAt: String(r.created_at),
    })),
    orders: orderRows.map((r) => ({
      id: String(r.id),
      itemType: r.item_type as WhatsAppOrder['itemType'],
      itemId: String(r.item_id),
      itemTitle: String(r.item_title),
      itemUrl: String(r.item_url),
      unitPrice: Number(r.unit_price),
      totalPrice: Number(r.total_price),
      travelDate: String(r.travel_date),
      guests: Number(r.guests),
      customerName: String(r.customer_name),
      customerPhone: String(r.customer_phone),
      note: r.note ? String(r.note) : '',
      status: r.status as OrderStatus,
      adminNotes: r.admin_notes ? String(r.admin_notes) : '',
      whatsappUrl: String(r.whatsapp_url),
      createdAt: toIso(r.created_at),
    })),
    inquiries: inqRows.map((r) => ({
      id: String(r.id),
      formType: r.form_type as InquiryItem['formType'],
      fullName: String(r.full_name),
      phone: String(r.phone),
      email: r.email ? String(r.email) : undefined,
      subject: r.subject ? String(r.subject) : undefined,
      message: r.message ? String(r.message) : undefined,
      destination: r.destination ? String(r.destination) : undefined,
      budget: r.budget ? String(r.budget) : undefined,
      duration: r.duration ? String(r.duration) : undefined,
      guests: r.guests != null ? Number(r.guests) : undefined,
      travelDate: r.travel_date ? String(r.travel_date) : undefined,
      tourSlug: r.tour_slug ? String(r.tour_slug) : undefined,
      status: r.status as InquiryStatus,
      adminNotes: r.admin_notes ? String(r.admin_notes) : undefined,
      createdAt: toIso(r.created_at),
    })),
    subscribers: subRows.map((r) => ({
      id: String(r.id),
      email: String(r.email),
      locale: r.locale as Locale,
      createdAt: toIso(r.created_at),
    })),
    staffProfiles: await listStaffProfiles(),
  };
}

// ==================== PUBLIC WRITES ====================
export async function insertOrder(order: WhatsAppOrder): Promise<void> {
  if (pool && mysqlConnected) {
    await pool.execute(
      `INSERT INTO orders (id, item_type, item_id, item_title, item_url, unit_price, total_price, travel_date, guests, customer_name, customer_phone, note, status, admin_notes, whatsapp_url)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        order.id,
        order.itemType,
        order.itemId,
        order.itemTitle,
        order.itemUrl,
        order.unitPrice,
        order.totalPrice,
        order.travelDate,
        order.guests,
        order.customerName,
        order.customerPhone,
        order.note || '',
        order.status,
        order.adminNotes || '',
        order.whatsappUrl,
      ]
    );
  } else {
    memoryStore.orders.unshift(order);
  }
}

export async function insertInquiry(inq: InquiryItem): Promise<void> {
  if (pool && mysqlConnected) {
    await pool.execute(
      `INSERT INTO inquiries (id, form_type, full_name, phone, email, subject, message, destination, budget, duration, guests, travel_date, tour_slug, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        inq.id,
        inq.formType,
        inq.fullName,
        inq.phone,
        inq.email || null,
        inq.subject || null,
        inq.message || null,
        inq.destination || null,
        inq.budget || null,
        inq.duration || null,
        inq.guests ?? null,
        inq.travelDate || null,
        inq.tourSlug || null,
        inq.status,
      ]
    );
  } else {
    memoryStore.inquiries.unshift(inq);
  }
}

export async function insertSubscriber(
  sub: NewsletterSub
): Promise<{ subscriber: NewsletterSub; alreadySubscribed: boolean }> {
  if (pool && mysqlConnected) {
    const [existingRows] = await pool.query<RowDataPacket[]>(
      'SELECT id, email, locale, created_at FROM newsletter_subscribers WHERE email = ? LIMIT 1',
      [sub.email]
    );
    if (existingRows.length > 0) {
      const existing = existingRows[0];
      return {
        subscriber: {
          id: String(existing.id),
          email: String(existing.email),
          locale: (existing.locale as Locale) || sub.locale,
          createdAt: toIso(existing.created_at),
        },
        alreadySubscribed: true,
      };
    }

    await pool.execute(
      `INSERT INTO newsletter_subscribers (id, email, locale)
       VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE locale = VALUES(locale)`,
      [sub.id, sub.email, sub.locale]
    );
    return { subscriber: sub, alreadySubscribed: false };
  }

  const existing = memoryStore.subscribers.find((s) => s.email === sub.email);
  if (existing) {
    return { subscriber: existing, alreadySubscribed: true };
  }
  memoryStore.subscribers.unshift(sub);
  return { subscriber: sub, alreadySubscribed: false };
}

export async function insertComment(cmt: BlogComment): Promise<void> {
  if (pool && mysqlConnected) {
    await pool.execute(
      `INSERT INTO blog_comments (id, post_id, author_name, body, status)
       VALUES (?, ?, ?, ?, ?)`,
      [cmt.id, cmt.postId, cmt.authorName, cmt.body, cmt.status]
    );
  } else {
    memoryStore.comments.unshift(cmt);
  }
}

// ==================== ADMIN CRUD ====================
export async function upsertTour(tour: Tour): Promise<void> {
  const spots =
    typeof tour.availableSpots === 'number' && Number.isFinite(tour.availableSpots)
      ? Math.max(0, Math.floor(tour.availableSpots))
      : null;
  if (pool && mysqlConnected) {
    await pool.execute(
      `INSERT INTO tours (id, slug, code, category_id, price, duration_days, hotel_stars, available_spots, featured, status, is_deleted, data_json)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE slug = VALUES(slug), code = VALUES(code), category_id = VALUES(category_id), price = VALUES(price), duration_days = VALUES(duration_days), hotel_stars = VALUES(hotel_stars), available_spots = VALUES(available_spots), featured = VALUES(featured), status = VALUES(status), is_deleted = VALUES(is_deleted), data_json = VALUES(data_json)`,
      [
        tour.id,
        tour.slug,
        tour.code,
        tour.categoryId,
        tour.price,
        tour.durationDays,
        tour.hotelStars,
        spots,
        tour.featured ? 1 : 0,
        tour.status,
        tour.isDeleted ? 1 : 0,
        JSON.stringify({ ...tour, availableSpots: spots }),
      ]
    );
  } else {
    const nextTour = { ...tour, availableSpots: spots };
    const idx = memoryStore.tours.findIndex((t) => t.id === tour.id);
    if (idx >= 0) memoryStore.tours[idx] = nextTour;
    else memoryStore.tours.unshift(nextTour);
  }
}

export async function softDeleteTourDb(id: string): Promise<void> {
  if (pool && mysqlConnected) {
    await pool.execute(
      "UPDATE tours SET is_deleted = 1, data_json = JSON_SET(data_json, '$.isDeleted', true) WHERE id = ?",
      [id]
    );
  } else {
    memoryStore.tours = memoryStore.tours.map((t) => (t.id === id ? { ...t, isDeleted: true } : t));
  }
}

export async function upsertPackage(pkg: TourPackage): Promise<void> {
  if (pool && mysqlConnected) {
    await pool.execute(
      `INSERT INTO tour_packages (id, slug, code, category_id, price, duration_days, featured, status, is_deleted, data_json)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE slug = VALUES(slug), price = VALUES(price), status = VALUES(status), is_deleted = VALUES(is_deleted), data_json = VALUES(data_json)`,
      [
        pkg.id,
        pkg.slug,
        pkg.code,
        pkg.categoryId,
        pkg.price,
        pkg.durationDays,
        pkg.featured ? 1 : 0,
        pkg.status,
        pkg.isDeleted ? 1 : 0,
        JSON.stringify(pkg),
      ]
    );
  } else {
    const idx = memoryStore.packages.findIndex((p) => p.id === pkg.id);
    if (idx >= 0) memoryStore.packages[idx] = pkg;
    else memoryStore.packages.unshift(pkg);
  }
}

export async function softDeletePackageDb(id: string): Promise<void> {
  if (pool && mysqlConnected) {
    await pool.execute(
      "UPDATE tour_packages SET is_deleted = 1, data_json = JSON_SET(data_json, '$.isDeleted', true) WHERE id = ?",
      [id]
    );
  } else {
    memoryStore.packages = memoryStore.packages.map((p) => (p.id === id ? { ...p, isDeleted: true } : p));
  }
}

export async function upsertCategory(cat: Category): Promise<void> {
  if (pool && mysqlConnected) {
    await pool.execute(
      `INSERT INTO categories (id, slug, status, is_deleted, data_json)
       VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE slug = VALUES(slug), status = VALUES(status), is_deleted = VALUES(is_deleted), data_json = VALUES(data_json)`,
      [cat.id, cat.slug, cat.status, cat.isDeleted ? 1 : 0, JSON.stringify(cat)]
    );
  } else {
    const idx = memoryStore.categories.findIndex((c) => c.id === cat.id);
    if (idx >= 0) memoryStore.categories[idx] = cat;
    else memoryStore.categories.unshift(cat);
  }
}

export async function upsertPost(post: BlogPost): Promise<void> {
  if (pool && mysqlConnected) {
    await pool.execute(
      `INSERT INTO posts (id, slug, category_id, published_at, status, is_deleted, data_json)
       VALUES (?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE slug = VALUES(slug), status = VALUES(status), is_deleted = VALUES(is_deleted), data_json = VALUES(data_json)`,
      [post.id, post.slug, post.categoryId, post.publishedAt, post.status, post.isDeleted ? 1 : 0, JSON.stringify(post)]
    );
  } else {
    const idx = memoryStore.posts.findIndex((p) => p.id === post.id);
    if (idx >= 0) memoryStore.posts[idx] = post;
    else memoryStore.posts.unshift(post);
  }
}

export async function softDeletePostDb(id: string): Promise<void> {
  if (pool && mysqlConnected) {
    await pool.execute(
      "UPDATE posts SET is_deleted = 1, data_json = JSON_SET(data_json, '$.isDeleted', true) WHERE id = ?",
      [id]
    );
  } else {
    memoryStore.posts = memoryStore.posts.map((p) => (p.id === id ? { ...p, isDeleted: true } : p));
  }
}

export async function upsertService(srv: ServiceItem): Promise<void> {
  if (pool && mysqlConnected) {
    await pool.execute(
      `INSERT INTO services (id, slug, status, is_deleted, data_json)
       VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE slug = VALUES(slug), status = VALUES(status), is_deleted = VALUES(is_deleted), data_json = VALUES(data_json)`,
      [srv.id, srv.slug, srv.status, srv.isDeleted ? 1 : 0, JSON.stringify(srv)]
    );
  } else {
    const idx = memoryStore.services.findIndex((s) => s.id === srv.id);
    if (idx >= 0) memoryStore.services[idx] = srv;
    else memoryStore.services.unshift(srv);
  }
}

export async function updateOrderStatusDb(id: string, status: OrderStatus, adminNotes: string): Promise<void> {
  if (pool && mysqlConnected) {
    await pool.execute('UPDATE orders SET status = ?, admin_notes = ? WHERE id = ?', [
      status,
      adminNotes,
      id,
    ]);
  } else {
    memoryStore.orders = memoryStore.orders.map((o) =>
      o.id === id ? { ...o, status, adminNotes } : o
    );
  }
}

export async function updateInquiryStatusDb(id: string, status: InquiryStatus, adminNotes: string): Promise<void> {
  if (pool && mysqlConnected) {
    await pool.execute('UPDATE inquiries SET status = ?, admin_notes = ? WHERE id = ?', [
      status,
      adminNotes,
      id,
    ]);
  } else {
    memoryStore.inquiries = memoryStore.inquiries.map((inq) =>
      inq.id === id ? { ...inq, status, adminNotes } : inq
    );
  }
}

export async function upsertSettingsDb(next: SiteSettings): Promise<void> {
  if (pool && mysqlConnected) {
    await pool.execute(
      `INSERT INTO cms_kv (doc_key, data_json) VALUES ('settings', ?)
       ON DUPLICATE KEY UPDATE data_json = VALUES(data_json)`,
      [JSON.stringify(next)]
    );
  } else {
    memoryStore.settings = next;
  }
}

export async function upsertPageBlocksDb(next: PageBlocks): Promise<void> {
  if (pool && mysqlConnected) {
    await pool.execute(
      `INSERT INTO cms_kv (doc_key, data_json) VALUES ('page_blocks', ?)
       ON DUPLICATE KEY UPDATE data_json = VALUES(data_json)`,
      [JSON.stringify(next)]
    );
  } else {
    memoryStore.pageBlocks = next;
  }
}

export async function insertMediaDb(asset: MediaAsset): Promise<void> {
  if (pool && mysqlConnected) {
    await pool.execute(
      `INSERT INTO media_assets (id, title, url, alt_text, category, created_at)
       VALUES (?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE title = VALUES(title), url = VALUES(url), alt_text = VALUES(alt_text)`,
      [asset.id, asset.title, asset.url, asset.alt, asset.category, asset.createdAt]
    );
  } else {
    memoryStore.media.unshift(asset);
  }
}

export async function upsertFaqDb(faq: FaqItem): Promise<void> {
  if (pool && mysqlConnected) {
    await pool.execute(
      `INSERT INTO faqs (id, category, data_json) VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE category = VALUES(category), data_json = VALUES(data_json)`,
      [faq.id, faq.category, JSON.stringify(faq)]
    );
  } else {
    const idx = memoryStore.faqs.findIndex((f) => f.id === faq.id);
    if (idx >= 0) memoryStore.faqs[idx] = faq;
    else memoryStore.faqs.unshift(faq);
  }
}

export async function upsertTestimonialDb(item: Testimonial): Promise<void> {
  if (pool && mysqlConnected) {
    await pool.execute(
      `INSERT INTO testimonials (id, data_json) VALUES (?, ?)
       ON DUPLICATE KEY UPDATE data_json = VALUES(data_json)`,
      [item.id, JSON.stringify(item)]
    );
  } else {
    const idx = memoryStore.testimonials.findIndex((t) => t.id === item.id);
    if (idx >= 0) memoryStore.testimonials[idx] = item;
    else memoryStore.testimonials.unshift(item);
  }
}

export async function upsertTeamMemberDb(member: TeamMember): Promise<void> {
  if (pool && mysqlConnected) {
    await pool.execute(
      `INSERT INTO team_members (id, data_json) VALUES (?, ?)
       ON DUPLICATE KEY UPDATE data_json = VALUES(data_json)`,
      [member.id, JSON.stringify(member)]
    );
  } else {
    const idx = memoryStore.team.findIndex((m) => m.id === member.id);
    if (idx >= 0) memoryStore.team[idx] = member;
    else memoryStore.team.unshift(member);
  }
}
