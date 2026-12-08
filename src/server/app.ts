import compression from 'compression';
import crypto from 'crypto';
import { createClient, type Client } from '@libsql/client';
import { put as putBlob } from '@vercel/blob';
import express from 'express';
import type { Express, NextFunction, Request, Response } from 'express';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  DEFAULT_ADMIN_PROFILE,
  DEFAULT_CATEGORY_TESTIMONIALS,
  DEFAULT_CENTER_CONTENT,
  DEFAULT_HEALTH_READINGS,
  DEFAULT_ORDERS,
  DEFAULT_PAYMENT,
  DEFAULT_PRODUCTS,
  resolveHealthyImageUrl,
} from '../data/defaults.ts';
import type {
  AdminProfile,
  CategoryTestimonials,
  CenterContent,
  HealthReading,
  Order,
  PaymentConfig,
  Product,
} from '../types/mtunzaafya.ts';

function normalizeStoredText<T>(value: T): T {
  if (typeof value === 'string') {
    return value
      .replace(/â€”/g, '-')
      .replace(/â€“/g, '-')
      .replace(/â€/g, '')
      .replace(/Â/g, '')
      .replace(/�/g, '') as T;
  }
  if (Array.isArray(value)) {
    return value.map((item) => normalizeStoredText(item)) as T;
  }
  if (value && typeof value === 'object') {
    const normalized: Record<string, unknown> = {};
    for (const [key, child] of Object.entries(value)) {
      normalized[key] = normalizeStoredText(child);
    }
    return normalized as T;
  }
  return value;
}

export interface StoreState {
  products: Product[];
  categoryTestimonials: CategoryTestimonials;
  orders: Order[];
  paymentConfig: PaymentConfig;
  adminProfile: AdminProfile;
  centerContent: CenterContent;
  healthReadings: HealthReading[];
}

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(__dirname, '..', '..');
const SEED_DATA_DIR = fs.existsSync(path.join(PROJECT_ROOT, 'data'))
  ? path.join(PROJECT_ROOT, 'data')
  : path.resolve(process.cwd(), 'data');
const SEED_STORE_FILE = path.join(SEED_DATA_DIR, 'store.json');

const IS_VERCEL = Boolean(process.env.VERCEL);
const DATA_DIR = IS_VERCEL
  ? path.join(os.tmpdir(), 'mtunzaafya-data')
  : SEED_DATA_DIR;
const UPLOADS_DIR = path.resolve(DATA_DIR, 'uploads');
const STORE_FILE = path.resolve(DATA_DIR, 'store.json');

fs.mkdirSync(UPLOADS_DIR, { recursive: true });

if (IS_VERCEL && !fs.existsSync(STORE_FILE) && fs.existsSync(SEED_STORE_FILE)) {
  try {
    fs.copyFileSync(SEED_STORE_FILE, STORE_FILE);
  } catch {
    // Fallback to DEFAULT_* in readStore()
  }
}

let cachedStore: StoreState | null = null;
let tursoClient: Client | null = null;

function getTursoClient(): Client | null {
  const url = process.env.TURSO_DATABASE_URL;
  const authToken = process.env.TURSO_AUTH_TOKEN;
  if (!url || !authToken) return null;
  if (!tursoClient) {
    tursoClient = createClient({ url, authToken });
  }
  return tursoClient;
}

async function readStorePersistent(): Promise<StoreState> {
  const client = getTursoClient();
  if (client) {
    try {
      await client.execute(`CREATE TABLE IF NOT EXISTS mtunzaafya_store (
        id TEXT PRIMARY KEY,
        value TEXT NOT NULL,
        updated_at TEXT NOT NULL
      )`);
      const result = await client.execute({
        sql: 'SELECT value FROM mtunzaafya_store WHERE id = ?',
        args: ['shared-store'],
      });
      if (result.rows.length > 0) {
        const parsed = JSON.parse(String(result.rows[0].value)) as StoreState;
        const normalized = normalizeStoredText(parsed);
        cachedStore = normalized;
        return normalized;
      }
      const seed = readStore();
      await writeStorePersistent(seed);
      return seed;
    } catch (err) {
      console.error('Turso read failed, using local seed:', err);
    }
  }
  return readStore();
}

async function writeStorePersistent(state: StoreState): Promise<void> {
  cachedStore = state;
  writeStore(state);
  const client = getTursoClient();
  if (!client) return;
  try {
    await client.execute(`CREATE TABLE IF NOT EXISTS mtunzaafya_store (
      id TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )`);
    await client.execute({
      sql: `INSERT INTO mtunzaafya_store (id, value, updated_at)
            VALUES (?, ?, ?)
            ON CONFLICT(id) DO UPDATE SET value=excluded.value, updated_at=excluded.updated_at`,
      args: ['shared-store', JSON.stringify(state), new Date().toISOString()],
    });
  } catch (err) {
    console.error('Turso write failed:', err);
  }
}

function sanitizeAdminProfile(profile: AdminProfile): AdminProfile {
  return {
    fullName: profile.fullName,
    role: profile.role,
    location: profile.location,
    phone: profile.phone,
    email: profile.email,
  };
}

function writeStore(state: StoreState): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmpFile = `${STORE_FILE}.${process.pid}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(state, null, 2), 'utf-8');
  fs.renameSync(tmpFile, STORE_FILE);
  cachedStore = state;
}

function readStore(): StoreState {
  if (cachedStore) return cachedStore;
  const candidateFiles = [STORE_FILE, SEED_STORE_FILE];
  for (const file of candidateFiles) {
    try {
      if (fs.existsSync(file)) {
        const raw = fs.readFileSync(file, 'utf-8');
        const parsed = JSON.parse(raw) as Partial<StoreState>;
        let healed = false;
        const products: Product[] =
          Array.isArray(parsed.products) && parsed.products.length > 0
            ? parsed.products.map((p) => {
                const safeImage = resolveHealthyImageUrl(
                  p.image,
                  p.category,
                  p.id
                );
                if (safeImage !== p.image) healed = true;
                return { ...p, image: safeImage };
              })
            : DEFAULT_PRODUCTS;

        cachedStore = {
          products,
          categoryTestimonials: parsed.categoryTestimonials
            ? {
                Kisukari: Array.isArray(parsed.categoryTestimonials.Kisukari)
                  ? parsed.categoryTestimonials.Kisukari
                  : DEFAULT_CATEGORY_TESTIMONIALS.Kisukari,
                Pressure: Array.isArray(parsed.categoryTestimonials.Pressure)
                  ? parsed.categoryTestimonials.Pressure
                  : DEFAULT_CATEGORY_TESTIMONIALS.Pressure,
              }
            : DEFAULT_CATEGORY_TESTIMONIALS,
          orders: Array.isArray(parsed.orders) ? parsed.orders : DEFAULT_ORDERS,
          paymentConfig: parsed.paymentConfig
            ? { ...DEFAULT_PAYMENT, ...parsed.paymentConfig }
            : DEFAULT_PAYMENT,
          adminProfile: parsed.adminProfile
            ? sanitizeAdminProfile({
                ...DEFAULT_ADMIN_PROFILE,
                ...parsed.adminProfile,
              })
            : DEFAULT_ADMIN_PROFILE,
          centerContent: parsed.centerContent
            ? { ...DEFAULT_CENTER_CONTENT, ...parsed.centerContent }
            : DEFAULT_CENTER_CONTENT,
          healthReadings: Array.isArray(parsed.healthReadings)
            ? parsed.healthReadings
            : DEFAULT_HEALTH_READINGS,
        };
        if (healed || file !== STORE_FILE) {
          try {
            writeStore(cachedStore);
          } catch {
            // Keep in-memory state if read-only
          }
        }
        return cachedStore;
      }
    } catch (err) {
      console.error('Failed to read store.json, using defaults:', err);
    }
  }
  const initial: StoreState = {
    products: DEFAULT_PRODUCTS,
    categoryTestimonials: DEFAULT_CATEGORY_TESTIMONIALS,
    orders: DEFAULT_ORDERS,
    paymentConfig: DEFAULT_PAYMENT,
    adminProfile: DEFAULT_ADMIN_PROFILE,
    centerContent: DEFAULT_CENTER_CONTENT,
    healthReadings: DEFAULT_HEALTH_READINGS,
  };
  try {
    writeStore(initial);
  } catch {
    cachedStore = initial;
  }
  return initial;
}

const ALLOWED_UPLOAD_EXT: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/pjpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'image/avif': 'avif',
  'video/mp4': 'mp4',
  'video/webm': 'webm',
  'video/quicktime': 'mov',
  'video/3gpp': '3gp',
  'video/3gpp2': '3g2',
  'video/x-m4v': 'm4v',
  'video/ogg': 'ogv',
  'audio/mpeg': 'mp3',
  'audio/mp3': 'mp3',
  'audio/wav': 'wav',
  'audio/x-wav': 'wav',
  'audio/wave': 'wav',
  'audio/ogg': 'ogg',
  'audio/opus': 'opus',
  'audio/webm': 'weba',
  'audio/mp4': 'm4a',
  'audio/x-m4a': 'm4a',
  'audio/m4a': 'm4a',
  'audio/aac': 'aac',
  'audio/flac': 'flac',
  'audio/3gpp': '3gp',
  'audio/amr': 'amr',
};

const ALLOWED_EXT_FALLBACK: Record<string, string> = {
  jpg: 'jpg',
  jpeg: 'jpg',
  png: 'png',
  webp: 'webp',
  gif: 'gif',
  avif: 'avif',
  mp4: 'mp4',
  m4v: 'm4v',
  mov: 'mov',
  webm: 'webm',
  '3gp': '3gp',
  ogv: 'ogv',
  mp3: 'mp3',
  wav: 'wav',
  ogg: 'ogg',
  opus: 'opus',
  weba: 'weba',
  m4a: 'm4a',
  aac: 'aac',
  flac: 'flac',
  amr: 'amr',
};

const IMAGE_ONLY_EXTS = new Set(['jpg', 'png', 'webp', 'gif', 'avif']);

function resolveUploadExtension(
  rawMime: string | undefined,
  rawFilename: string | undefined,
  imagesOnly = false
): string {
  const cleanMime = String(rawMime || '')
    .split(';')[0]
    .trim()
    .toLowerCase();
  let ext = ALLOWED_UPLOAD_EXT[cleanMime];
  if (!ext && rawFilename) {
    const baseExt = path
      .extname(String(rawFilename))
      .replace(/^\./, '')
      .toLowerCase();
    ext = ALLOWED_EXT_FALLBACK[baseExt];
  }
  if (!ext || (imagesOnly && !IMAGE_ONLY_EXTS.has(ext))) {
    throw new Error('Unsupported file type');
  }
  return ext;
}

function writeUploadBufferToDisk(
  buffer: Buffer,
  prefix: string,
  ext: string
): string {
  if (!buffer || buffer.length === 0) {
    throw new Error('Empty file payload');
  }
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  const safePrefix =
    prefix.replace(/[^a-z0-9_-]/gi, '').slice(0, 24) || 'media';
  const filename = `${safePrefix}-${Date.now()}-${crypto.randomBytes(4).toString('hex')}.${ext}`;
  const outPath = path.resolve(UPLOADS_DIR, path.basename(filename));
  if (!outPath.startsWith(UPLOADS_DIR + path.sep)) {
    throw new Error('Invalid upload target');
  }
  fs.writeFileSync(outPath, buffer);
  return `/uploads/${filename}`;
}

function saveDataUrlToDisk(
  dataUrl: string,
  prefix = 'media',
  imagesOnly = false
): string {
  const match = dataUrl.match(/^data:([^;,]+)(?:;[^,]+)*;base64,(.+)$/);
  if (!match) {
    throw new Error('Unsupported data URL format');
  }
  const ext = resolveUploadExtension(match[1], undefined, imagesOnly);
  const buffer = Buffer.from(match[2], 'base64');
  return writeUploadBufferToDisk(buffer, prefix, ext);
}

function getPublicStorePayload(store: StoreState) {
  return {
    products: store.products,
    categoryTestimonials: store.categoryTestimonials,
    paymentConfig: store.paymentConfig,
    centerContent: store.centerContent,
    adminProfile: sanitizeAdminProfile(store.adminProfile),
  };
}

export function attachErrorMiddleware(app: Express): void {
  app.use(
    (err: unknown, _req: Request, res: Response, next: NextFunction) => {
      if (
        typeof err === 'object' &&
        err !== null &&
        'type' in err &&
        (err as { type?: string }).type === 'entity.too.large'
      ) {
        res.status(413).json({ error: 'File is too large (max 60MB)' });
        return;
      }
      if (
        err instanceof SyntaxError &&
        typeof err === 'object' &&
        err !== null &&
        'status' in err &&
        (err as { status?: number }).status === 400
      ) {
        res.status(400).json({ error: 'Invalid JSON request payload' });
        return;
      }
      next(err);
    }
  );
}

export function createApiApp(): Express {
  const app = express();

  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(compression());
  app.use(express.json({ limit: '25mb' }));
  app.use(
    '/uploads',
    express.static(UPLOADS_DIR, {
      maxAge: '7d',
      immutable: true,
      setHeaders: (res) => {
        res.setHeader('X-Content-Type-Options', 'nosniff');
      },
    })
  );
  app.use('/uploads', (_req, res) => {
    res.status(404).end();
  });

  app.use('/api', (_req, res, next) => {
    res.setHeader('Cache-Control', 'no-store');
    next();
  });

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, uptime: Math.round(process.uptime()) });
  });

  app.get('/api/store', async (_req, res) => {
    res.json(getPublicStorePayload(await readStorePersistent()));
  });

  app.get('/api/orders/track/:ticket', async (req, res) => {
    let cleanTicket = '';
    try {
      cleanTicket = decodeURIComponent(String(req.params.ticket || ''))
        .trim()
        .toUpperCase();
    } catch {
      cleanTicket = String(req.params.ticket || '').trim().toUpperCase();
    }
    if (!cleanTicket) {
      res.status(400).json({ error: 'Ticket required' });
      return;
    }
    const store = await readStorePersistent();
    const found = store.orders.find(
      (o) => o.ticket.toUpperCase() === cleanTicket
    );
    if (!found) {
      res.status(404).json({ error: 'Ticket not found' });
      return;
    }
    res.json({
      order: {
        ticket: found.ticket,
        name: found.name,
        phone: '',
        location: found.location,
        transport: found.transport,
        items: found.items,
        total: found.total,
        status: found.status,
        createdAt: found.createdAt,
      },
    });
  });

  app.get('/api/admin/data', async (_req, res) => {
    const store = await readStorePersistent();
    res.json({
      orders: store.orders,
      healthReadings: store.healthReadings,
      adminProfile: sanitizeAdminProfile(store.adminProfile),
    });
  });

  app.post(
    '/api/upload-file',
    express.raw({ type: '*/*', limit: '60mb' }),
    async (req, res) => {
      try {
        const buffer = Buffer.isBuffer(req.body) ? req.body : Buffer.alloc(0);
        const prefix =
          typeof req.query.prefix === 'string'
            ? req.query.prefix
            : String(req.headers['x-upload-prefix'] || 'media');
        const rawMime = String(
          req.headers['x-file-mime'] || req.headers['content-type'] || ''
        );
        const rawFilename = String(req.headers['x-file-name'] || '');
        const ext = resolveUploadExtension(rawMime, rawFilename, false);
        if (process.env.BLOB_READ_WRITE_TOKEN) {
          const safeName = `${prefix}-${crypto.randomBytes(8).toString('hex')}.${ext}`;
          const blob = await putBlob(safeName, buffer, {
            access: 'public',
            contentType: rawMime,
          });
          res.json({ url: blob.url });
          return;
        }
        const url = writeUploadBufferToDisk(buffer, prefix, ext);
        res.json({ url });
      } catch (err) {
        console.error('Binary upload error:', err);
        res.status(400).json({ error: 'Unsupported or invalid upload file' });
      }
    }
  );

  app.post('/api/upload', async (req, res) => {
    const body = req.body as { dataUrl?: string; prefix?: string };
    if (!body?.dataUrl || typeof body.dataUrl !== 'string') {
      res.status(400).json({ error: 'Invalid upload payload' });
      return;
    }
    try {
      if (process.env.BLOB_READ_WRITE_TOKEN) {
        const match = body.dataUrl.match(/^data:([^;,]+)[^,]*,(.+)$/s);
        if (!match) throw new Error('Invalid data URL');
        const mime = match[1];
        const ext = resolveUploadExtension(mime, undefined, false);
        const buffer = Buffer.from(match[2], 'base64');
        const safeName = `${body.prefix || 'asset'}-${crypto.randomBytes(8).toString('hex')}.${ext}`;
        const blob = await putBlob(safeName, buffer, { access: 'public', contentType: mime });
        res.json({ url: blob.url });
        return;
      }
      const url = saveDataUrlToDisk(body.dataUrl, body.prefix || 'asset');
      res.json({ url });
    } catch (err) {
      console.error('Upload error:', err);
      res.status(400).json({ error: 'Unsupported or invalid upload file' });
    }
  });

  app.put('/api/products', async (req, res) => {
    const body = req.body as { products?: Product[] };
    if (!Array.isArray(body?.products)) {
      res.status(400).json({ error: 'Products array required' });
      return;
    }
    const store = await readStorePersistent();
    const sanitizedProducts = body.products.map((p) => ({
      ...p,
      image: resolveHealthyImageUrl(p.image, p.category, p.id),
    }));
    await writeStorePersistent({ ...store, products: sanitizedProducts });
    res.json({ products: sanitizedProducts });
  });

  app.put('/api/testimonials', async (req, res) => {
    const body = req.body as { categoryTestimonials?: CategoryTestimonials };
    if (!body?.categoryTestimonials) {
      res.status(400).json({ error: 'categoryTestimonials required' });
      return;
    }
    const store = await readStorePersistent();
    await writeStorePersistent({ ...store, categoryTestimonials: body.categoryTestimonials });
    res.json({ categoryTestimonials: body.categoryTestimonials });
  });

  app.put('/api/payment', async (req, res) => {
    const body = req.body as { paymentConfig?: PaymentConfig };
    if (!body?.paymentConfig) {
      res.status(400).json({ error: 'paymentConfig required' });
      return;
    }
    const store = await readStorePersistent();
    await writeStorePersistent({ ...store, paymentConfig: body.paymentConfig });
    res.json({ paymentConfig: body.paymentConfig });
  });

  app.put('/api/admin-profile', async (req, res) => {
    const body = req.body as { adminProfile?: AdminProfile };
    if (!body?.adminProfile) {
      res.status(400).json({ error: 'adminProfile required' });
      return;
    }
    const store = await readStorePersistent();
    const nextProfile = sanitizeAdminProfile({
      ...store.adminProfile,
      ...body.adminProfile,
    });
    await writeStorePersistent({ ...store, adminProfile: nextProfile });
    res.json({ adminProfile: nextProfile });
  });

  app.put('/api/center-content', async (req, res) => {
    const body = req.body as { centerContent?: CenterContent };
    if (!body?.centerContent) {
      res.status(400).json({ error: 'centerContent required' });
      return;
    }
    const store = await readStorePersistent();
    await writeStorePersistent({ ...store, centerContent: body.centerContent });
    res.json({ centerContent: body.centerContent });
  });

  app.put('/api/health-readings', async (req, res) => {
    const body = req.body as { healthReadings?: HealthReading[] };
    if (!Array.isArray(body?.healthReadings)) {
      res.status(400).json({ error: 'healthReadings array required' });
      return;
    }
    const store = await readStorePersistent();
    await writeStorePersistent({ ...store, healthReadings: body.healthReadings });
    res.json({ healthReadings: body.healthReadings });
  });

  app.post('/api/orders', async (req, res) => {
    const body = req.body as { order?: Order };
    if (
      !body?.order ||
      typeof body.order.ticket !== 'string' ||
      !body.order.ticket.trim() ||
      typeof body.order.name !== 'string' ||
      typeof body.order.phone !== 'string'
    ) {
      res.status(400).json({ error: 'Valid order required' });
      return;
    }
    if (body.order.screenshot && body.order.paymentScreenshotConfirmed !== true) {
      res.status(400).json({ error: 'Payment screenshot must be explicitly confirmed' });
      return;
    }
    const incoming: Order = {
      ticket: body.order.ticket.trim(),
      name: body.order.name.trim(),
      phone: body.order.phone.trim(),
      country: body.order.country,
      location: String(body.order.location || '').trim(),
      transport: String(body.order.transport || '').trim(),
      items: String(body.order.items || '').trim(),
      total: Number.isFinite(Number(body.order.total))
        ? Number(body.order.total)
        : 0,
      status: 'Inasubiri Uthibitisho',
      createdAt: body.order.createdAt || new Date().toLocaleString(),
      paymentScreenshotConfirmed: body.order.paymentScreenshotConfirmed,
    };
    if (body.order.screenshot && body.order.screenshot.startsWith('data:')) {
      try {
        if (process.env.BLOB_READ_WRITE_TOKEN) {
          const match = body.order.screenshot.match(/^data:([^;,]+)[^,]*,(.+)$/s);
          if (!match) throw new Error('Invalid payment receipt');
          const buffer = Buffer.from(match[2], 'base64');
          const ext = resolveUploadExtension(match[1], undefined, true);
          const blob = await putBlob(`receipt-${crypto.randomBytes(8).toString('hex')}.${ext}`, buffer, {
            access: 'public',
            contentType: match[1],
          });
          incoming.screenshot = blob.url;
        } else {
          incoming.screenshot = saveDataUrlToDisk(
            body.order.screenshot,
            'receipt',
            true
          );
        }
      } catch {
        res.status(400).json({ error: 'Invalid payment receipt image' });
        return;
      }
    }
    const store = await readStorePersistent();
    const nextOrders = [incoming, ...store.orders];
    await writeStorePersistent({ ...store, orders: nextOrders });
    res.status(201).json({ order: incoming });
  });

  app.patch('/api/orders/:ticket/approve', async (req, res) => {
    let ticket = '';
    try {
      ticket = decodeURIComponent(req.params.ticket || '').trim();
    } catch {
      ticket = String(req.params.ticket || '').trim();
    }
    const store = await readStorePersistent();
    let updated: Order | undefined;
    const nextOrders = store.orders.map((o) => {
      if (o.ticket === ticket) {
        updated = { ...o, status: 'Imeidhinishwa' };
        return updated;
      }
      return o;
    });
    if (!updated) {
      res.status(404).json({ error: 'Order not found' });
      return;
    }
    await writeStorePersistent({ ...store, orders: nextOrders });
    res.json({ order: updated, orders: nextOrders });
  });

  return app;
}
