import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import nodemailer from 'nodemailer';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import {
  checkRateLimit,
  formatInquiryEmail,
  validateServerInquiry,
} from './src/utils/inquiryPayload.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const RECIPIENT_EMAIL = (process.env.CONTACT_EMAIL || 'virusahlawy@gmail.com').trim();
const BRAND_NAME = 'Mahmoudi Tech';

const rateBuckets = new Map<string, number[]>();

function getClientKey(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return req.ip || req.socket.remoteAddress || 'unknown';
}

function buildServerMailtoUrl(subject: string, body: string): string {
  const params = new URLSearchParams({ subject, body });
  return `mailto:${RECIPIENT_EMAIL}?${params.toString()}`;
}

async function sendViaResend(email: {
  subject: string;
  text: string;
  html: string;
  replyTo?: string;
}): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    return false;
  }

  const rawFrom = process.env.RESEND_FROM?.trim() || '';
  const usesFreeMailDomain = /@(gmail|googlemail|yahoo|hotmail|outlook|live)\.com>?$/i.test(
    rawFrom
  );
  const from =
    !rawFrom || usesFreeMailDomain
      ? `${BRAND_NAME} <onboarding@resend.dev>`
      : rawFrom;

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from,
      to: [RECIPIENT_EMAIL],
      subject: email.subject,
      text: email.text,
      html: email.html,
      ...(email.replyTo ? { reply_to: email.replyTo } : {}),
    }),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    throw new Error(`Resend HTTP ${response.status}: ${errText.slice(0, 200)}`);
  }

  return true;
}

async function sendViaSmtp(email: {
  subject: string;
  text: string;
  html: string;
  replyTo?: string;
}): Promise<boolean> {
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.trim();
  if (!user || !pass) {
    return false;
  }

  const host = process.env.SMTP_HOST?.trim() || 'smtp.gmail.com';
  const port = Number(process.env.SMTP_PORT) || 465;
  const sanitizedPass = pass.replace(/\s+/g, '');

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 10000,
    auth: { user, pass: sanitizedPass },
  });

  await transporter.sendMail({
    from: `"${BRAND_NAME}" <${user}>`,
    to: RECIPIENT_EMAIL,
    subject: email.subject,
    text: email.text,
    html: email.html,
    ...(email.replyTo ? { replyTo: email.replyTo } : {}),
  });

  return true;
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '16kb' }));

  app.get('/api/inquiries/status', (_req: Request, res: Response) => {
    const hasSmtp = Boolean(
      process.env.SMTP_USER?.trim() && process.env.SMTP_PASS?.trim()
    );
    const hasResend = Boolean(process.env.RESEND_API_KEY?.trim());
    const provider = hasSmtp ? 'smtp' : hasResend ? 'resend' : 'none';
    res.json({
      configured: hasSmtp || hasResend,
      provider,
      recipient: RECIPIENT_EMAIL,
      ...(hasSmtp
        ? {
            smtpHost: process.env.SMTP_HOST?.trim() || 'smtp.gmail.com',
            smtpPort: Number(process.env.SMTP_PORT) || 465,
          }
        : {}),
    });
  });

  app.post('/api/inquiries', async (req: Request, res: Response) => {
    const clientKey = getClientKey(req);
    if (!checkRateLimit(rateBuckets, clientKey, Date.now(), 5, 10 * 60 * 1000)) {
      res.status(429).json({
        ok: false,
        error: 'تم إرسال عدد كبير من الطلبات خلال وقت قصير. يرجى المحاولة بعد دقائق.',
      });
      return;
    }

    const validation = validateServerInquiry(
      typeof req.body === 'object' && req.body !== null ? req.body : {}
    );

    if (!validation.ok || !validation.data) {
      res.status(400).json({
        ok: false,
        errors: validation.errors ?? { form: 'بيانات الطلب غير صالحة.' },
      });
      return;
    }

    // Silently ignore honeypot bot submissions
    if (validation.data.isBot) {
      res.status(200).json({ ok: true, delivered: true });
      return;
    }

    const email = formatInquiryEmail(validation.data, BRAND_NAME);
    const mailtoUrl = buildServerMailtoUrl(email.subject, email.text);

    try {
      if (await sendViaSmtp(email)) {
        res.status(200).json({
          ok: true,
          delivered: true,
          provider: 'smtp',
          recipient: RECIPIENT_EMAIL,
        });
        return;
      }

      if (await sendViaResend(email)) {
        res.status(200).json({
          ok: true,
          delivered: true,
          provider: 'resend',
          recipient: RECIPIENT_EMAIL,
        });
        return;
      }

      res.status(200).json({
        ok: true,
        delivered: false,
        reason: 'email_not_configured',
        recipient: RECIPIENT_EMAIL,
        mailtoUrl,
      });
    } catch (error) {
      console.error('Failed to deliver project inquiry email:', error);
      res.status(502).json({
        ok: false,
        error: 'تعذر الإرسال التلقائي حاليًا. يمكنك الإرسال فورًا عبر تطبيق البريد أو واتساب.',
        recipient: RECIPIENT_EMAIL,
        mailtoUrl,
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
