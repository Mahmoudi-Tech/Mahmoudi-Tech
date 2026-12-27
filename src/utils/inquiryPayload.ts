export interface RawInquiryPayload {
  name?: unknown;
  contact?: unknown;
  projectType?: unknown;
  details?: unknown;
  website?: unknown;
}

export interface SanitizedInquiry {
  name: string;
  contact: string;
  projectType: string;
  details: string;
  isBot: boolean;
}

export interface InquiryValidationResult {
  ok: boolean;
  data?: SanitizedInquiry;
  errors?: Record<string, string>;
}

const ALLOWED_PROJECT_TYPES = new Set([
  'متجر إلكتروني',
  'تطبيق إسلامي أو معرفي',
  'موقع نادي رياضي أو خدمة',
  'لعبة ويب تفاعلية',
  'تطبيق مطعم وطلبات',
  'مشروع مخصص آخر',
]);

export function stripHeaderNewlines(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function isValidEmailAddress(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
}

export function validateServerInquiry(
  payload: RawInquiryPayload
): InquiryValidationResult {
  const errors: Record<string, string> = {};

  const honeypot = typeof payload.website === 'string' ? payload.website.trim() : '';
  if (honeypot.length > 0) {
    return {
      ok: true,
      data: {
        name: '',
        contact: '',
        projectType: '',
        details: '',
        isBot: true,
      },
    };
  }

  const name = typeof payload.name === 'string' ? stripHeaderNewlines(payload.name) : '';
  const contact =
    typeof payload.contact === 'string' ? stripHeaderNewlines(payload.contact) : '';
  const rawType =
    typeof payload.projectType === 'string'
      ? stripHeaderNewlines(payload.projectType)
      : '';
  const details = typeof payload.details === 'string' ? payload.details.trim() : '';

  if (name.length < 2 || name.length > 100) {
    errors.name = 'يرجى إدخال الاسم (بين 2 و100 حرف).';
  }

  if (contact.length < 5 || contact.length > 150) {
    errors.contact = 'يرجى إدخال بريد إلكتروني أو رقم هاتف صالح للتواصل.';
  }

  if (details.length < 10 || details.length > 2000) {
    errors.details = 'يرجى كتابة وصف واضح للمشروع (بين 10 و2000 حرف).';
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }

  const projectType = ALLOWED_PROJECT_TYPES.has(rawType)
    ? rawType
    : 'مشروع مخصص آخر';

  return {
    ok: true,
    data: {
      name,
      contact,
      projectType,
      details,
      isBot: false,
    },
  };
}

export function formatInquiryEmail(
  inquiry: Omit<SanitizedInquiry, 'isBot'>,
  brandName = 'Mahmoudi Tech'
): { subject: string; text: string; html: string; replyTo?: string } {
  const safeSubject = stripHeaderNewlines(
    `طلب مشروع جديد (${inquiry.projectType}) من ${inquiry.name}`
  ).slice(0, 160);

  const text = [
    `طلب مشروع جديد عبر موقع ${brandName}`,
    '',
    `الاسم: ${inquiry.name}`,
    `وسيلة التواصل: ${inquiry.contact}`,
    `نوع المشروع: ${inquiry.projectType}`,
    '',
    'تفاصيل المشروع:',
    inquiry.details,
  ].join('\n');

  const html = `
    <div dir="rtl" style="font-family: Arial, sans-serif; background:#f7f7f5; padding:24px; color:#18181b;">
      <div style="max-width:560px; margin:0 auto; background:#ffffff; border:1px solid #e4e4df; border-radius:12px; padding:24px;">
        <h2 style="margin:0 0 16px; color:#b87d14; font-size:20px;">طلب مشروع جديد — ${escapeHtml(brandName)}</h2>
        <p style="margin:6px 0;"><strong>الاسم:</strong> ${escapeHtml(inquiry.name)}</p>
        <p style="margin:6px 0;"><strong>وسيلة التواصل:</strong> <span dir="ltr">${escapeHtml(inquiry.contact)}</span></p>
        <p style="margin:6px 0;"><strong>نوع المشروع:</strong> ${escapeHtml(inquiry.projectType)}</p>
        <hr style="border:none; border-top:1px solid #e4e4df; margin:16px 0;" />
        <p style="margin:0 0 8px;"><strong>تفاصيل المشروع:</strong></p>
        <p style="margin:0; white-space:pre-line; line-height:1.7;">${escapeHtml(inquiry.details)}</p>
      </div>
    </div>
  `.trim();

  const replyTo = isValidEmailAddress(inquiry.contact) ? inquiry.contact : undefined;
  return { subject: safeSubject, text, html, replyTo };
}

export function checkRateLimit(
  bucket: Map<string, number[]>,
  key: string,
  nowMs: number,
  maxRequests = 5,
  windowMs = 10 * 60 * 1000
): boolean {
  const cutoff = nowMs - windowMs;
  const recent = (bucket.get(key) ?? []).filter((ts) => ts > cutoff);
  if (recent.length >= maxRequests) {
    bucket.set(key, recent);
    return false;
  }
  recent.push(nowMs);
  bucket.set(key, recent);
  return true;
}
