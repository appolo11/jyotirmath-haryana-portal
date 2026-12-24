import dotenv from 'dotenv';
dotenv.config();

import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { createServer as createViteServer } from 'vite';

import {
  isAdminEmail,
  optionalAuth,
  requireAdmin,
  requireAuth,
  type AuthRequest,
} from './src/middleware/auth.ts';
import {
  createOrderRecord,
  getAdminLedger,
  getDevoteesList,
  getDiyaStats,
  getDonationsForUser,
  getOrCreateUser,
  getOrderByOrderId,
  recordDiyaSankalp,
  settleWebhookTransaction,
} from './src/db/repository.ts';
import {
  AUTHORITATIVE_CAUSES,
  getRazorpayClient,
  getRazorpayConfig,
  signWebhookRawBody,
  verifyWebhookSignature,
} from './src/lib/razorpay.ts';
import { buildReceiptInboxHtml, sendReceiptEmail } from './src/lib/email.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env['PORT'] || 3000);

// Trust reverse proxy headers for rate limiting & secure origin detection
app.set('trust proxy', 1);

// Hardened security headers (HSTS, CSP allowlisting Razorpay & Firebase Auth, iframe-safe)
app.use(
  helmet({
    frameguard: false, // Allow embedding inside AI Studio preview iframe
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: [
          "'self'",
          "'unsafe-inline'",
          "'unsafe-eval'",
          'https://checkout.razorpay.com',
          'https://apis.google.com',
        ],
        styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
        fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
        imgSrc: ["'self'", 'data:', 'blob:', 'https://*.googleusercontent.com', 'https://*.razorpay.com'],
        mediaSrc: ["'self'", 'blob:', 'data:'],
        connectSrc: [
          "'self'",
          'https://api.razorpay.com',
          'https://lumberjack.razorpay.com',
          'https://identitytoolkit.googleapis.com',
          'https://securetoken.googleapis.com',
          'https://*.googleapis.com',
        ],
        frameSrc: [
          "'self'",
          'https://api.razorpay.com',
          'https://checkout.razorpay.com',
          'https://*.firebaseapp.com',
        ],
        frameAncestors: [
          "'self'",
          'https://aistudio.google.com',
          'https://*.google.com',
          'https://*.googleusercontent.com',
        ],
      },
    },
    crossOriginEmbedderPolicy: false,
    crossOriginOpenerPolicy: { policy: 'same-origin-allow-popups' },
    hsts: {
      maxAge: 31536000,
      includeSubDomains: true,
      preload: true,
    },
  })
);

// Rate limiters (swap store to Redis in multi-instance production using REDIS_URL)
const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests. Please wait a moment.' },
});

const orderLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many checkout attempts. Please try again shortly.' },
});

const webhookLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 40,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Webhook rate limit exceeded.' },
});

app.use('/api/', apiLimiter);

// 1. Raw-body Razorpay Webhook Route MUST be registered BEFORE express.json()
app.post(
  '/api/v1/webhooks/razorpay',
  webhookLimiter,
  express.raw({ type: 'application/json', limit: '256kb' }),
  async (req, res) => {
    try {
      const rawBody = Buffer.isBuffer(req.body)
        ? req.body
        : Buffer.from(typeof req.body === 'string' ? req.body : '', 'utf8');
      const sigHeader = req.header('X-Razorpay-Signature');

      const valid = verifyWebhookSignature(rawBody, sigHeader);
      if (!valid) {
        console.warn('Rejected Razorpay webhook: invalid HMAC-SHA256 signature');
        res.status(401).json({ error: 'Invalid X-Razorpay-Signature' });
        return;
      }

      const parsed = JSON.parse(rawBody.toString('utf8')) as {
        event?: string;
        event_id?: string;
        payload?: {
          payment?: {
            entity?: {
              id?: string;
              order_id?: string;
              method?: string;
              status?: string;
            };
          };
          virtual_account?: {
            entity?: {
              id?: string;
              notes?: { order_id?: string };
            };
          };
          order_id?: string;
          payment_id?: string;
          method?: string;
          status?: string;
        };
      };

      const eventType = String(parsed.event || 'unknown');
      const eventId = String(
        req.header('x-razorpay-event-id') || parsed.event_id || `evt_${crypto.randomBytes(6).toString('hex')}`
      );
      const orderId = String(
        parsed.payload?.payment?.entity?.order_id ||
          parsed.payload?.virtual_account?.entity?.notes?.order_id ||
          parsed.payload?.order_id ||
          ''
      );
      const paymentId = String(
        parsed.payload?.payment?.entity?.id ||
          parsed.payload?.payment_id ||
          `pay_${crypto.randomBytes(6).toString('hex')}`
      );
      const methodLabel = String(
        parsed.payload?.payment?.entity?.method || parsed.payload?.method || 'UPI'
      );

      let outcome: 'CAPTURED' | 'FAILED' | 'PENDING' = 'PENDING';
      if (eventType === 'payment.captured' || eventType === 'virtual_account.credited') {
        outcome = 'CAPTURED';
      } else if (eventType === 'payment.failed') {
        outcome = 'FAILED';
      }

      if (!orderId) {
        res.status(400).json({ error: 'Missing order_id in webhook payload.' });
        return;
      }

      const result = await settleWebhookTransaction({
        eventId,
        eventType,
        orderId,
        paymentId,
        methodLabel,
        outcome,
        signatureVerified: true,
      });

      res.status(200).json({
        ok: true,
        eventId,
        duplicateIgnored: result.duplicateIgnored,
        orderStatus: result.order?.status ?? null,
        receiptNo: result.order?.receiptNo ?? null,
      });
    } catch (error) {
      console.error('Webhook processing error:', error);
      res.status(500).json({ error: 'Webhook processing failed.' });
    }
  }
);

// Standard JSON parser for all other API routes
app.use(express.json({ limit: '128kb' }));

// Validation schemas
const createOrderSchema = z.object({
  causeId: z.string().min(1).max(60),
  dhamRef: z.string().max(120).optional().default(''),
  frequency: z.enum(['one-time', 'monthly', 'sponsor']).default('one-time'),
  amountInr: z.number().int().min(101).max(10000000),
  paymentChannel: z.enum(['qr', 'upi', 'bank']).default('qr'),
  donorName: z.string().trim().min(2).max(120),
  donorPhone: z.string().trim().regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number.'),
  donorEmail: z.string().trim().email().max(160),
  donorCity: z.string().trim().max(100).optional().default(''),
  donorGotra: z.string().trim().max(80).optional().default(''),
  donorPan: z
    .string()
    .trim()
    .transform((v) => v.toUpperCase())
    .refine((v) => v === '' || /^[A-Z]{5}[0-9]{4}[A-Z]$/.test(v), 'Invalid PAN format.')
    .optional()
    .default(''),
  dpdpConsent: z.boolean().refine((v) => v === true, {
    message: 'DPDP Act consent is required.',
  }),
});

const diyaSchema = z.object({
  devoteeName: z.string().trim().min(2).max(80),
  prayer: z.string().trim().max(240).optional().default(''),
});

const simulateSchema = z.object({
  orderId: z.string().trim().min(6).max(80),
  outcome: z.enum(['success', 'failure']),
  methodLabel: z.string().trim().min(2).max(80),
  webhookEventName: z.enum(['payment.captured', 'payment.failed', 'virtual_account.credited']),
  paymentRef: z.string().trim().min(4).max(80),
});

// Public config (never exposes secrets)
app.get('/api/v1/config', (_req, res) => {
  const cfg = getRazorpayConfig();
  res.json({
    razorpayKeyId: cfg.keyId || null,
    razorpayMode: cfg.modeLabel,
    isLiveMode: cfg.isLiveMode,
    causes: AUTHORITATIVE_CAUSES,
  });
});

// Diya Sankalp (persisted in Cloud SQL PostgreSQL)
app.get('/api/v1/diyas', async (_req, res) => {
  try {
    const stats = await getDiyaStats();
    res.json(stats);
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Unable to load diyas.' });
  }
});

app.post('/api/v1/diyas', async (req, res) => {
  const parsed = diyaSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid input.' });
    return;
  }
  try {
    const result = await recordDiyaSankalp(parsed.data.devoteeName, parsed.data.prayer);
    res.status(201).json(result);
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Unable to record diya.' });
  }
});

// Devotee / Bhakt Mandal Directory
app.get('/api/v1/devotees', async (_req, res) => {
  try {
    const devotees = await getDevoteesList();
    res.json({ devotees });
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Unable to load devotees.' });
  }
});

// Server-side Order Creation (authoritative INR -> paise conversion)
app.post('/api/v1/orders', orderLimiter, optionalAuth, async (req: AuthRequest, res) => {
  const parsed = createOrderSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid donation details.' });
    return;
  }

  const data = parsed.data;
  const cause = AUTHORITATIVE_CAUSES.find((c) => c.id === data.causeId);
  if (!cause) {
    res.status(400).json({ error: 'Selected seva cause is invalid.' });
    return;
  }

  const amountPaise = data.amountInr * 100;
  const rand = Math.floor(100000 + Math.random() * 900000);
  const cfg = getRazorpayConfig();
  let orderId = `order_JSH${rand}`;
  const receiptRef = `rcpt_${rand}`;

  try {
    if (req.user) {
      await getOrCreateUser(
        req.user.uid,
        req.user.email || data.donorEmail,
        req.user.name || data.donorName
      );
    }

    const rzp = getRazorpayClient();
    if (rzp) {
      const rzpOrder = await rzp.orders.create({
        amount: amountPaise,
        currency: 'INR',
        receipt: receiptRef,
        notes: {
          causeId: cause.id,
          dhamRef: data.dhamRef || 'Haryana 24 Avatar',
          frequency: data.frequency,
        },
      });
      orderId = rzpOrder.id;
    }

    const virtualAccountNo = `22233300${rand}`;
    const virtualIfsc = 'RAZR0000001';

    const saved = await createOrderRecord({
      orderId,
      userUid: req.user?.uid || null,
      causeId: cause.id,
      causeName: cause.name,
      dhamRef: data.dhamRef,
      frequency: data.frequency,
      amountPaise,
      donorName: data.donorName,
      donorEmail: data.donorEmail,
      donorPhone: data.donorPhone,
      donorCity: data.donorCity,
      donorGotra: data.donorGotra,
      donorPan: data.donorPan,
      dpdpConsent: data.dpdpConsent,
      paymentChannel: data.paymentChannel,
      virtualAccountNo,
      virtualIfsc,
      razorpayLiveMode: cfg.isLiveMode,
    });

    res.status(201).json({
      orderId: saved.orderId,
      amountPaise: saved.amountPaise,
      amountInr: saved.amountPaise / 100,
      currency: saved.currency,
      causeName: saved.causeName,
      virtualAccountNo: saved.virtualAccountNo,
      virtualIfsc: saved.virtualIfsc,
      upiUri: `upi://pay?pa=jyotirmath.haryana@rzp&pn=Jyotirmath+Sansthan+Haryana&am=${saved.amountPaise / 100}&cu=INR&tr=${saved.orderId}`,
      razorpayKeyId: cfg.keyId || null,
      razorpayMode: cfg.modeLabel,
    });
  } catch (error) {
    console.error('Order creation error:', error);
    res.status(500).json({ error: error instanceof Error ? error.message : 'Unable to create order.' });
  }
});

// Non-PII order status polling endpoint
app.get('/api/v1/orders/:orderId/status', async (req, res) => {
  const orderId = String(req.params['orderId'] || '');
  if (!/^order_[a-zA-Z0-9_]{6,40}$/.test(orderId)) {
    res.status(400).json({ error: 'Invalid order identifier.' });
    return;
  }
  try {
    const order = await getOrderByOrderId(orderId);
    if (!order) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    res.json({
      orderId: order.orderId,
      status: order.status,
      amountInr: order.amountPaise / 100,
      receiptNo: order.receiptNo,
      paymentId: order.paymentId,
      paymentMethodLabel: order.paymentMethodLabel,
      causeName: order.causeName,
      donorName: order.donorName,
      donorPan: order.donorPan || 'Not Provided',
      updatedAt: order.updatedAt,
    });
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Unable to load status.' });
  }
});

// Send or resend 80G receipt email to the order's registered donor email
app.post('/api/v1/orders/:orderId/send-receipt', orderLimiter, async (req, res) => {
  const orderId = String(req.params['orderId'] || '');
  if (!/^order_[a-zA-Z0-9_]{6,40}$/.test(orderId)) {
    res.status(400).json({ error: 'Invalid order identifier.' });
    return;
  }
  try {
    const order = await getOrderByOrderId(orderId);
    if (!order) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    if (order.status !== 'CAPTURED') {
      res.status(400).json({ error: 'Receipt is available only for captured donations.' });
      return;
    }
    const emailStatus = await sendReceiptEmail({
      toEmail: order.donorEmail,
      donorName: order.donorName,
      donorPan: order.donorPan || 'Not Provided',
      causeName: order.causeName,
      amountInr: order.amountPaise / 100,
      methodLabel: order.paymentMethodLabel,
      orderId: order.orderId,
      paymentId: order.paymentId || '',
      receiptNo: order.receiptNo || '',
      dateLabel: new Date(order.updatedAt).toLocaleString('en-IN', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }),
    });
    res.json({ ok: true, emailStatus });
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Unable to send receipt email.' });
  }
});

// Rendered in-app email preview (for client demos & sandbox inspection)
app.get('/api/v1/email-preview/:orderId', async (req, res) => {
  const orderId = String(req.params['orderId'] || '');
  if (!/^order_[a-zA-Z0-9_]{6,40}$/.test(orderId)) {
    res.status(400).send('Invalid order identifier.');
    return;
  }
  try {
    const order = await getOrderByOrderId(orderId);
    if (!order || order.status !== 'CAPTURED') {
      res.status(404).send('Receipt preview not found for this order.');
      return;
    }
    const html = buildReceiptInboxHtml({
      toEmail: order.donorEmail,
      donorName: order.donorName,
      donorPan: order.donorPan || 'Not Provided',
      causeName: order.causeName,
      amountInr: order.amountPaise / 100,
      methodLabel: order.paymentMethodLabel,
      orderId: order.orderId,
      paymentId: order.paymentId || '',
      receiptNo: order.receiptNo || '',
      dateLabel: new Date(order.updatedAt).toLocaleString('en-IN', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }),
    });
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(html);
  } catch (error) {
    console.error('Email preview error:', error);
    res.status(500).send('Unable to render email preview.');
  }
});

// Test-Mode Checkout Settlement Endpoint (disabled automatically in Live Mode)
// Signs the payload server-side with HMAC-SHA256 and routes through the real raw-body verification & transactional idempotency logic!
app.post('/api/v1/test-checkout/simulate', orderLimiter, async (req, res) => {
  const cfg = getRazorpayConfig();
  if (cfg.isLiveMode) {
    res.status(403).json({ error: 'Test simulation is disabled in live payment mode.' });
    return;
  }

  const parsed = simulateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid test simulation request.' });
    return;
  }

  try {
    const existing = await getOrderByOrderId(parsed.data.orderId);
    if (!existing) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }

    const eventId = `evt_${crypto.randomBytes(6).toString('hex')}`;
    const payload = {
      event_id: eventId,
      event: parsed.data.webhookEventName,
      payload: {
        order_id: existing.orderId,
        payment_id: parsed.data.paymentRef,
        amount_paise: existing.amountPaise,
        currency: 'INR',
        method: parsed.data.methodLabel,
        status: parsed.data.outcome === 'success' ? 'captured' : 'failed',
      },
    };
    const rawBody = Buffer.from(JSON.stringify(payload), 'utf8');
    const signature = signWebhookRawBody(rawBody);
    const verified = verifyWebhookSignature(rawBody, signature);
    if (!verified) {
      res.status(500).json({ error: 'Internal signature verification failed.' });
      return;
    }

    const outcome = parsed.data.outcome === 'success' ? 'CAPTURED' : 'FAILED';
    const result = await settleWebhookTransaction({
      eventId,
      eventType: parsed.data.webhookEventName,
      orderId: existing.orderId,
      paymentId: parsed.data.paymentRef,
      methodLabel: parsed.data.methodLabel,
      outcome,
      signatureVerified: true,
    });

    let emailStatus = undefined;
    const dateLabel = result.order
      ? new Date(result.order.updatedAt).toLocaleString('en-IN', {
          dateStyle: 'medium',
          timeStyle: 'short',
        })
      : '';

    if (outcome === 'CAPTURED' && result.order) {
      emailStatus = await sendReceiptEmail({
        toEmail: result.order.donorEmail,
        donorName: result.order.donorName,
        donorPan: result.order.donorPan || 'Not Provided',
        causeName: result.order.causeName,
        amountInr: result.order.amountPaise / 100,
        methodLabel: result.order.paymentMethodLabel,
        orderId: result.order.orderId,
        paymentId: result.order.paymentId || '',
        receiptNo: result.order.receiptNo || '',
        dateLabel,
      });
    }

    res.status(200).json({
      ok: true,
      eventId,
      signatureVerified: true,
      signaturePreview: `${signature.slice(0, 16)}…`,
      duplicateIgnored: result.duplicateIgnored,
      receipt: result.order
        ? {
            receiptNo: result.order.receiptNo || '',
            date: dateLabel,
            name: result.order.donorName,
            email: result.order.donorEmail,
            phone: result.order.donorPhone,
            pan: result.order.donorPan || 'Not Provided',
            cause: result.order.causeName,
            method: result.order.paymentMethodLabel,
            orderId: result.order.orderId,
            payId: result.order.paymentId || '',
            amount: result.order.amountPaise / 100,
            status: result.order.status,
            signaturePreview: `${signature.slice(0, 16)}…${signature.slice(-8)}`,
            webhookEventId: eventId,
            emailStatus,
          }
        : null,
    });
  } catch (error) {
    console.error('Test settlement failed:', error);
    res.status(500).json({ error: error instanceof Error ? error.message : 'Settlement failed.' });
  }
});

// Verify a Razorpay Standard Checkout client callback (when rzp_test_ or rzp_live_ keys are configured)
app.post('/api/v1/payments/verify', optionalAuth, async (req: AuthRequest, res) => {
  const cfg = getRazorpayConfig();
  if (!cfg.hasLiveSdk) {
    res.status(400).json({ error: 'Razorpay SDK keys are not configured.' });
    return;
  }

  const body = z
    .object({
      razorpay_order_id: z.string().min(4),
      razorpay_payment_id: z.string().min(4),
      razorpay_signature: z.string().min(10),
    })
    .safeParse(req.body);

  if (!body.success) {
    res.status(400).json({ error: 'Invalid payment verification payload.' });
    return;
  }

  const expected = crypto
    .createHmac('sha256', cfg.keySecret)
    .update(`${body.data.razorpay_order_id}|${body.data.razorpay_payment_id}`)
    .digest('hex');

  const expectedBuf = Buffer.from(expected, 'utf8');
  const receivedBuf = Buffer.from(body.data.razorpay_signature.trim(), 'utf8');
  if (expectedBuf.length !== receivedBuf.length || !crypto.timingSafeEqual(expectedBuf, receivedBuf)) {
    res.status(401).json({ error: 'Invalid Razorpay signature.' });
    return;
  }

  try {
    const eventId = `sdk_${body.data.razorpay_payment_id}`;
    const result = await settleWebhookTransaction({
      eventId,
      eventType: 'payment.captured',
      orderId: body.data.razorpay_order_id,
      paymentId: body.data.razorpay_payment_id,
      methodLabel: 'Razorpay Hosted Checkout',
      outcome: 'CAPTURED',
      signatureVerified: true,
    });

    if (!result.order) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }

    const dateLabel = new Date(result.order.updatedAt).toLocaleString('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });

    const emailStatus = await sendReceiptEmail({
      toEmail: result.order.donorEmail,
      donorName: result.order.donorName,
      donorPan: result.order.donorPan || 'Not Provided',
      causeName: result.order.causeName,
      amountInr: result.order.amountPaise / 100,
      methodLabel: result.order.paymentMethodLabel,
      orderId: result.order.orderId,
      paymentId: result.order.paymentId || '',
      receiptNo: result.order.receiptNo || '',
      dateLabel,
    });

    const sig = body.data.razorpay_signature.trim();
    const signaturePreview = `${sig.slice(0, 16)}…${sig.slice(-8)}`;

    res.json({
      ok: true,
      duplicateIgnored: result.duplicateIgnored,
      signaturePreview,
      receipt: {
        receiptNo: result.order.receiptNo || '',
        date: dateLabel,
        name: result.order.donorName,
        email: result.order.donorEmail,
        phone: result.order.donorPhone,
        pan: result.order.donorPan || 'Not Provided',
        cause: result.order.causeName,
        method: result.order.paymentMethodLabel,
        orderId: result.order.orderId,
        payId: result.order.paymentId || '',
        amount: result.order.amountPaise / 100,
        status: result.order.status,
        signaturePreview,
        webhookEventId: eventId,
        emailStatus,
      },
    });
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Verification failed.' });
  }
});

// Authenticated donor profile & own donation history
app.get('/api/v1/me', requireAuth, async (req: AuthRequest, res) => {
  try {
    const user = req.user!;
    await getOrCreateUser(user.uid, user.email || '', user.name || '');
    res.json({
      uid: user.uid,
      email: user.email || '',
      name: user.name || '',
      isAdmin: isAdminEmail(user.email),
    });
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Unable to load profile.' });
  }
});

app.get('/api/v1/my-donations', requireAuth, async (req: AuthRequest, res) => {
  try {
    const rows = await getDonationsForUser(req.user!.uid);
    res.json({ donations: rows });
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Unable to load donations.' });
  }
});

// Admin-only full ledger & webhook audit log (RBAC enforced server-side)
app.get('/api/v1/admin/ledger', requireAdmin, async (_req: AuthRequest, res) => {
  try {
    const ledger = await getAdminLedger();
    res.json(ledger);
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Unable to load ledger.' });
  }
});

// Health endpoint
app.get('/api/v1/health', (_req, res) => {
  res.json({ status: 'ok', service: 'jyotirmath-haryana' });
});

// Chunked HTTP 206 byte-range streaming for MP4 assets (keeps each response <= 4 MiB
// so large walkthrough videos stream and seek smoothly behind Cloud Run HTTP/1 limits).
const VIDEO_MAX_CHUNK_BYTES = 4 * 1024 * 1024;
const SAFE_VIDEO_NAME = /^[a-zA-Z0-9_-]+\.mp4$/;

app.get('/assets/video/:filename', (req, res, next) => {
  const filename = path.basename(req.params['filename'] || '');
  if (!SAFE_VIDEO_NAME.test(filename)) {
    next();
    return;
  }

  const candidateDirs = [
    path.resolve(__dirname, 'dist', 'assets', 'video'),
    path.resolve(__dirname, 'public', 'assets', 'video'),
  ];

  let resolvedPath = '';
  for (const dir of candidateDirs) {
    const candidate = path.resolve(dir, filename);
    if (candidate.startsWith(dir + path.sep) && fs.existsSync(candidate)) {
      resolvedPath = candidate;
      break;
    }
  }

  if (!resolvedPath) {
    next();
    return;
  }

  let stat: fs.Stats;
  try {
    stat = fs.statSync(resolvedPath);
  } catch {
    res.status(404).end();
    return;
  }

  const fileSize = stat.size;
  res.setHeader('Content-Type', 'video/mp4');
  res.setHeader('Accept-Ranges', 'bytes');
  res.setHeader('Cache-Control', 'public, max-age=3600');

  if (req.method === 'HEAD') {
    res.setHeader('Content-Length', String(fileSize));
    res.status(200).end();
    return;
  }

  const rangeHeader = req.headers.range;
  if (!rangeHeader) {
    res.setHeader('Content-Length', String(fileSize));
    res.status(200);
    const fullStream = fs.createReadStream(resolvedPath);
    res.on('close', () => fullStream.destroy());
    fullStream.pipe(res);
    return;
  }

  const match = /^bytes=(\d*)-(\d*)$/.exec(rangeHeader.trim());
  if (!match) {
    res.status(416).setHeader('Content-Range', `bytes */${fileSize}`).end();
    return;
  }

  const rawStart = match[1];
  const rawEnd = match[2];
  let start: number;
  let end: number;

  if (rawStart === '' && rawEnd !== '') {
    const suffix = Number(rawEnd);
    if (!Number.isFinite(suffix) || suffix <= 0) {
      res.status(416).setHeader('Content-Range', `bytes */${fileSize}`).end();
      return;
    }
    start = Math.max(fileSize - suffix, 0);
    end = fileSize - 1;
  } else {
    start = rawStart === '' ? 0 : Number(rawStart);
    end = rawEnd === '' ? fileSize - 1 : Number(rawEnd);
  }

  if (
    !Number.isInteger(start) ||
    !Number.isInteger(end) ||
    start < 0 ||
    start >= fileSize ||
    end < start
  ) {
    res.status(416).setHeader('Content-Range', `bytes */${fileSize}`).end();
    return;
  }

  const clampedEnd = Math.min(end, start + VIDEO_MAX_CHUNK_BYTES - 1, fileSize - 1);
  const chunkSize = clampedEnd - start + 1;

  res.status(206);
  res.setHeader('Content-Range', `bytes ${start}-${clampedEnd}/${fileSize}`);
  res.setHeader('Content-Length', String(chunkSize));

  const stream = fs.createReadStream(resolvedPath, { start, end: clampedEnd });
  res.on('close', () => stream.destroy());
  stream.on('error', () => {
    if (!res.headersSent) res.status(500).end();
    else res.end();
  });
  stream.pipe(res);
});

async function startServer() {
  const isProd = process.env['NODE_ENV'] === 'production';

  if (isProd) {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
