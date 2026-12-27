import { useEffect, useState, type FormEvent } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  Mail,
  MessageCircle,
  X,
} from 'lucide-react';
import { SITE_BRAND } from '../data/projects';
import {
  buildMailtoUrl,
  buildWhatsAppUrl,
  validateInquiryForm,
  type InquiryFormData,
  type ValidationErrors,
} from '../utils/portfolio';

interface ContactModalProps {
  open: boolean;
  onClose: () => void;
}

type DeliveryStatus =
  | { state: 'sent'; recipient: string }
  | { state: 'fallback'; recipient: string; mailtoUrl: string }
  | null;

const INQUIRY_STORAGE_KEY = 'portfolio_inquiries_v1';

const INITIAL_FORM: InquiryFormData = {
  name: '',
  contact: '',
  projectType: 'متجر إلكتروني',
  details: '',
};

const PROJECT_TYPES = [
  'متجر إلكتروني',
  'تطبيق إسلامي أو معرفي',
  'موقع نادي رياضي أو خدمة',
  'لعبة ويب تفاعلية',
  'تطبيق مطعم وطلبات',
  'مشروع مخصص آخر',
];

export function ContactModal({ open, onClose }: ContactModalProps) {
  const [form, setForm] = useState<InquiryFormData>(INITIAL_FORM);
  const [honeypot, setHoneypot] = useState('');
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedData, setSubmittedData] = useState<InquiryFormData | null>(null);
  const [deliveryStatus, setDeliveryStatus] = useState<DeliveryStatus>(null);
  const [copiedSummary, setCopiedSummary] = useState(false);

  useEffect(() => {
    if (!open) {
      return;
    }

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!open) {
    return null;
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validationErrors = validateInquiryForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const cleaned: InquiryFormData = {
      name: form.name.trim(),
      contact: form.contact.trim(),
      projectType: form.projectType,
      details: form.details.trim(),
    };

    const summary = `طلب مشروع جديد - ${SITE_BRAND.name}\nالاسم: ${cleaned.name}\nالتواصل: ${cleaned.contact}\nنوع المشروع: ${cleaned.projectType}\nالتفاصيل: ${cleaned.details}`;
    const fallbackMailto = buildMailtoUrl(
      SITE_BRAND.email,
      `طلب مشروع: ${cleaned.projectType} - ${cleaned.name}`,
      summary
    );

    setSubmitting(true);
    setSubmitError('');
    setErrors({});

    try {
      const response = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...cleaned, website: honeypot }),
      });

      const result = await response.json().catch(() => ({}));

      const safeResultMailto =
        typeof result?.mailtoUrl === 'string' &&
        result.mailtoUrl.startsWith('mailto:')
          ? result.mailtoUrl
          : fallbackMailto;

      if (!response.ok) {
        if (result?.errors && typeof result.errors === 'object') {
          setErrors(result.errors);
          return;
        }
        setSubmitError(
          result?.error ||
            'تعذر إرسال الطلب تلقائيًا الآن. يمكنك الإرسال مباشرة بالبريد أو واتساب.'
        );
        setSubmittedData(cleaned);
        setDeliveryStatus({
          state: 'fallback',
          recipient: result?.recipient || SITE_BRAND.email,
          mailtoUrl: safeResultMailto,
        });
        return;
      }

      try {
        const existing = JSON.parse(
          window.localStorage.getItem(INQUIRY_STORAGE_KEY) || '[]'
        );
        const next = Array.isArray(existing)
          ? [{ ...cleaned, createdAt: new Date().toISOString() }, ...existing]
          : [{ ...cleaned, createdAt: new Date().toISOString() }];
        window.localStorage.setItem(INQUIRY_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }

      setSubmittedData(cleaned);
      if (result.delivered) {
        setDeliveryStatus({
          state: 'sent',
          recipient: result.recipient || SITE_BRAND.email,
        });
      } else {
        setDeliveryStatus({
          state: 'fallback',
          recipient: result.recipient || SITE_BRAND.email,
          mailtoUrl: safeResultMailto,
        });
      }
      setForm(INITIAL_FORM);
      setHoneypot('');
    } catch {
      setSubmittedData(cleaned);
      setDeliveryStatus({
        state: 'fallback',
        recipient: SITE_BRAND.email,
        mailtoUrl: fallbackMailto,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const summaryText = submittedData
    ? `طلب مشروع جديد - ${SITE_BRAND.name}\nالاسم: ${submittedData.name}\nالتواصل: ${submittedData.contact}\nنوع المشروع: ${submittedData.projectType}\nالتفاصيل: ${submittedData.details}`
    : '';

  const handleCopySummary = async () => {
    if (!summaryText) {
      return;
    }
    try {
      await navigator.clipboard.writeText(summaryText);
    } catch {
      const temp = document.createElement('textarea');
      temp.value = summaryText;
      document.body.appendChild(temp);
      temp.select();
      document.execCommand('copy');
      document.body.removeChild(temp);
    }
    setCopiedSummary(true);
    window.setTimeout(() => setCopiedSummary(false), 2200);
  };

  const handleResetAndClose = () => {
    setSubmittedData(null);
    setDeliveryStatus(null);
    setSubmitError('');
    setErrors({});
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm dark:bg-[#09090B]/85"
      role="dialog"
      aria-modal="true"
      aria-labelledby="inquiry-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          handleResetAndClose();
        }
      }}
    >
      <div className="animate-rise w-full max-w-lg overflow-hidden rounded-2xl border border-[#E4E4DF] bg-white dark:border-[#27272A] dark:bg-[#111114]">
        <div className="flex items-center justify-between border-b border-[#E4E4DF] px-6 py-4 dark:border-[#27272A]">
          <h2
            id="inquiry-modal-title"
            className="font-display text-lg font-bold text-[#18181B] dark:text-[#F4F4F5]"
          >
            اطلب تصميم مشروعك
          </h2>
          <button
            type="button"
            onClick={handleResetAndClose}
            aria-label="إغلاق نافذة الطلب"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E4E4DF] text-[#18181B] transition-colors hover:border-[#B87D14] hover:text-[#B87D14] dark:border-[#27272A] dark:text-[#F4F4F5] dark:hover:border-[#D9A441] dark:hover:text-[#D9A441] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6">
          {/* Quick Direct Contact Links */}
          <div className="mb-5 grid grid-cols-1 gap-2.5 border-b border-[#E4E4DF] pb-5 dark:border-[#27272A] sm:grid-cols-2">
            <a
              href={buildWhatsAppUrl(
                SITE_BRAND.whatsappDisplay,
                `مرحبًا ${SITE_BRAND.name}، أود الاستفسار عن تصميم مشروع جديد.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#E4E4DF] bg-[#F7F7F5] px-3.5 py-2.5 text-xs font-medium text-[#18181B] transition-colors hover:border-[#B87D14] hover:text-[#B87D14] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#F4F4F5] dark:hover:border-[#D9A441] dark:hover:text-[#D9A441]"
            >
              <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span dir="ltr" className="font-mono tabular-nums">
                {SITE_BRAND.whatsappDisplay}
              </span>
            </a>

            <a
              href={buildMailtoUrl(
                SITE_BRAND.email,
                `استفسار مشروع جديد - ${SITE_BRAND.name}`
              )}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#E4E4DF] bg-[#F7F7F5] px-3.5 py-2.5 text-xs font-medium text-[#18181B] transition-colors hover:border-[#B87D14] hover:text-[#B87D14] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#F4F4F5] dark:hover:border-[#D9A441] dark:hover:text-[#D9A441]"
            >
              <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span dir="ltr" className="truncate font-mono">
                {SITE_BRAND.email}
              </span>
            </a>
          </div>

          {submittedData && deliveryStatus ? (
            <div className="space-y-5 text-center" role="status">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#B87D14]/15 text-[#B87D14] dark:bg-[#D9A441]/15 dark:text-[#D9A441]">
                {deliveryStatus.state === 'sent' ? (
                  <CheckCircle2 className="h-6 w-6" />
                ) : (
                  <Mail className="h-6 w-6" />
                )}
              </div>

              {deliveryStatus.state === 'sent' ? (
                <div>
                  <h3 className="font-display text-xl font-bold text-[#18181B] dark:text-[#F4F4F5]">
                    تم إرسال طلبك إلى البريد بنجاح
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
                    شكرًا لك يا {submittedData.name}. وصلت تفاصيل مشروعك إلى{' '}
                    <span dir="ltr" className="font-mono text-[#B87D14] dark:text-[#D9A441]">
                      {deliveryStatus.recipient}
                    </span>{' '}
                    وسيتم الرد عليك قريبًا.
                  </p>
                </div>
              ) : (
                <div>
                  <h3 className="font-display text-xl font-bold text-[#18181B] dark:text-[#F4F4F5]">
                    طلبك جاهز للإرسال بالبريد
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
                    {submitError ||
                      'اضغط الزر بالأسفل لفتح بريدك وإرسال تفاصيل المشروع مباشرة إلى'}{' '}
                    {!submitError && (
                      <span dir="ltr" className="font-mono text-[#B87D14] dark:text-[#D9A441]">
                        {deliveryStatus.recipient}
                      </span>
                    )}
                    .
                  </p>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-center gap-2.5">
                {deliveryStatus.state === 'fallback' && (
                  <a
                    href={deliveryStatus.mailtoUrl}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#B87D14] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#9E6A10] dark:bg-[#D9A441] dark:text-[#09090B] dark:hover:bg-[#E5B65B]"
                  >
                    <Mail className="h-4 w-4" aria-hidden="true" />
                    <span>إرسال بالبريد الآن</span>
                  </a>
                )}

                <a
                  href={buildWhatsAppUrl(SITE_BRAND.whatsappDisplay, summaryText)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold transition-colors ${
                    deliveryStatus.state === 'sent'
                      ? 'bg-[#B87D14] text-white hover:bg-[#9E6A10] dark:bg-[#D9A441] dark:text-[#09090B] dark:hover:bg-[#E5B65B]'
                      : 'border border-[#E4E4DF] bg-[#F7F7F5] text-[#18181B] hover:border-[#B87D14] dark:border-[#27272A] dark:bg-[#17171B] dark:text-[#F4F4F5] dark:hover:border-[#D9A441]'
                  }`}
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>إرسال عبر واتساب</span>
                </a>

                <button
                  type="button"
                  onClick={handleCopySummary}
                  className="inline-flex items-center gap-2 rounded-lg border border-[#E4E4DF] bg-white px-4 py-2.5 text-xs font-medium text-[#18181B] transition-colors hover:border-[#B87D14] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#F4F4F5] dark:hover:border-[#D9A441] cursor-pointer"
                >
                  {copiedSummary ? (
                    <>
                      <Check className="h-4 w-4 text-[#B87D14] dark:text-[#D9A441]" />
                      <span>تم نسخ الملخص</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" />
                      <span>نسخ</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              {/* Hidden honeypot field against automated spam */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="inquiry-website">Website</label>
                <input
                  id="inquiry-website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </div>

              <div>
                <label
                  htmlFor="inquiry-name"
                  className="mb-1.5 block text-xs font-medium text-[#3F3F46] dark:text-[#D4D4D8]"
                >
                  الاسم
                </label>
                <input
                  id="inquiry-name"
                  type="text"
                  value={form.name}
                  onChange={(e) => {
                    setForm((prev) => ({ ...prev, name: e.target.value }));
                    if (errors.name) {
                      setErrors((prev) => ({ ...prev, name: undefined }));
                    }
                  }}
                  placeholder="مثال: أحمد محمد"
                  aria-invalid={Boolean(errors.name)}
                  className="w-full rounded-lg border border-[#D4D4CE] bg-[#F7F7F5] px-4 py-2.5 text-sm text-[#18181B] placeholder:text-[#71717A] focus:border-[#B87D14] focus:outline-none dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#F4F4F5] dark:focus:border-[#D9A441]"
                />
                {errors.name && (
                  <p role="alert" className="mt-1.5 text-xs text-rose-600 dark:text-rose-400">
                    {errors.name}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="inquiry-contact"
                  className="mb-1.5 block text-xs font-medium text-[#3F3F46] dark:text-[#D4D4D8]"
                >
                  البريد الإلكتروني أو رقم الهاتف
                </label>
                <input
                  id="inquiry-contact"
                  type="text"
                  dir="ltr"
                  value={form.contact}
                  onChange={(e) => {
                    setForm((prev) => ({ ...prev, contact: e.target.value }));
                    if (errors.contact) {
                      setErrors((prev) => ({ ...prev, contact: undefined }));
                    }
                  }}
                  placeholder="you@example.com / 010..."
                  aria-invalid={Boolean(errors.contact)}
                  className="w-full rounded-lg border border-[#D4D4CE] bg-[#F7F7F5] px-4 py-2.5 text-sm text-[#18181B] placeholder:text-[#71717A] focus:border-[#B87D14] focus:outline-none dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#F4F4F5] dark:focus:border-[#D9A441]"
                />
                {errors.contact && (
                  <p role="alert" className="mt-1.5 text-xs text-rose-600 dark:text-rose-400">
                    {errors.contact}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="inquiry-type"
                  className="mb-1.5 block text-xs font-medium text-[#3F3F46] dark:text-[#D4D4D8]"
                >
                  نوع المشروع
                </label>
                <select
                  id="inquiry-type"
                  value={form.projectType}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, projectType: e.target.value }))
                  }
                  className="w-full rounded-lg border border-[#D4D4CE] bg-[#F7F7F5] px-4 py-2.5 text-sm text-[#18181B] focus:border-[#B87D14] focus:outline-none dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#F4F4F5] dark:focus:border-[#D9A441]"
                >
                  {PROJECT_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="inquiry-details"
                  className="mb-1.5 block text-xs font-medium text-[#3F3F46] dark:text-[#D4D4D8]"
                >
                  فكرة المشروع وتفاصيله
                </label>
                <textarea
                  id="inquiry-details"
                  rows={3}
                  value={form.details}
                  onChange={(e) => {
                    setForm((prev) => ({ ...prev, details: e.target.value }));
                    if (errors.details) {
                      setErrors((prev) => ({ ...prev, details: undefined }));
                    }
                  }}
                  placeholder="اشرح باختصار فكرة موقعك أو تطبيقك والهدف الأساسي منه..."
                  aria-invalid={Boolean(errors.details)}
                  className="w-full resize-none rounded-lg border border-[#D4D4CE] bg-[#F7F7F5] px-4 py-2.5 text-sm text-[#18181B] placeholder:text-[#71717A] focus:border-[#B87D14] focus:outline-none dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#F4F4F5] dark:focus:border-[#D9A441]"
                />
                {errors.details && (
                  <p role="alert" className="mt-1.5 text-xs text-rose-600 dark:text-rose-400">
                    {errors.details}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-end gap-3 pt-1">
                <button
                  type="button"
                  onClick={handleResetAndClose}
                  className="rounded-lg px-4 py-2.5 text-xs font-medium text-[#52525B] transition-colors hover:text-[#18181B] dark:text-[#A1A1AA] dark:hover:text-[#F4F4F5] cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#B87D14] px-6 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#9E6A10] disabled:opacity-60 dark:bg-[#D9A441] dark:text-[#09090B] dark:hover:bg-[#E5B65B] cursor-pointer"
                >
                  {submitting && (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  )}
                  <span>{submitting ? 'جاري الإرسال...' : 'إرسال الطلب إلى البريد'}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
