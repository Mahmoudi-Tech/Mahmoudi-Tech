import { useEffect, useState, type FormEvent } from 'react';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { validateEmail } from '../utils/portfolio';

const WAITLIST_STORAGE_KEY = 'portfolio_upcoming_waitlist_v1';

export function UpcomingSection() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [subscribers, setSubscribers] = useState<string[]>([]);
  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(WAITLIST_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setSubscribers(parsed);
        }
      }
    } catch {
      // Ignore storage read errors
    }
  }, []);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validation = validateEmail(email);

    if (!validation.valid) {
      setError(validation.error ?? 'يرجى التحقق من البريد الإلكتروني.');
      return;
    }

    const normalized = email.trim().toLowerCase();
    const nextList = subscribers.includes(normalized)
      ? subscribers
      : [...subscribers, normalized];

    setSubscribers(nextList);
    setSubmittedEmail(normalized);
    setError('');
    setEmail('');

    try {
      window.localStorage.setItem(WAITLIST_STORAGE_KEY, JSON.stringify(nextList));
    } catch {
      // Ignore storage write errors
    }
  };

  return (
    <section
      id="upcoming"
      className="mx-auto max-w-[1280px] px-4 py-16 sm:px-6 lg:px-8 lg:py-24"
    >
      <div className="relative overflow-hidden rounded-2xl border border-[#E4E4DF] bg-white p-8 dark:border-[#27272A] dark:bg-[#111114] sm:p-12 lg:p-16">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 12% 20%, rgba(217, 164, 65, 0.12), transparent 46%)',
          }}
          aria-hidden="true"
        />

        <div className="relative z-10 grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="text-sm font-medium text-[#B87D14] dark:text-[#D9A441]">
              قيد التطوير والتجهيز
            </p>
            <h2 className="mt-3 font-display text-[clamp(1.85rem,3.6vw,3rem)] font-bold leading-tight text-[#18181B] dark:text-[#F4F4F5]">
              وانتظرونا قريبًا جدًا مع الجديد
            </h2>
            <p className="mt-4 max-w-[56ch] text-base leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
              نعمل حاليًا في Mahmoudi Tech على إطلاق تطبيقات ومشاريع مبتكرة
              جديدة تنضم إلى هذه المجموعة قريبًا. سجل بريدك ليصلك إشعار فور نشر
              الإصدارات القادمة.
            </p>

            <div className="mt-7 grid grid-cols-1 gap-4 border-t border-[#E4E4DF] pt-6 dark:border-[#27272A] sm:grid-cols-3">
              <div>
                <p className="font-mono text-xs tabular-nums text-[#B87D14] dark:text-[#D9A441]">
                  المرحلة القادمة
                </p>
                <p className="mt-1 text-sm font-medium text-[#18181B] dark:text-[#F4F4F5]">
                  تطبيقات ويب أسرع
                </p>
              </div>
              <div>
                <p className="font-mono text-xs tabular-nums text-[#B87D14] dark:text-[#D9A441]">
                  قريبًا
                </p>
                <p className="mt-1 text-sm font-medium text-[#18181B] dark:text-[#F4F4F5]">
                  تجارب ألعاب جديدة
                </p>
              </div>
              <div>
                <p className="font-mono text-xs tabular-nums text-[#B87D14] dark:text-[#D9A441]">
                  تحديثات مستمرة
                </p>
                <p className="mt-1 text-sm font-medium text-[#18181B] dark:text-[#F4F4F5]">
                  توسيع المتاجر والخدمات
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="flex flex-col gap-4 rounded-xl border border-[#E4E4DF] bg-[#F7F7F5] p-6 dark:border-[#27272A] dark:bg-[#09090B]/70"
            >
              <div>
                <label
                  htmlFor="waitlist-email"
                  className="block font-display text-sm font-semibold text-[#18181B] dark:text-[#F4F4F5]"
                >
                  كن أول من يعلم بالإطلاقات الجديدة
                </label>
                <p className="mt-1 text-xs text-[#52525B] dark:text-[#A1A1AA]">
                  بدون رسائل مزعجة — فقط تنبيه عند إضافة عمل جديد.
                </p>
              </div>

              <div>
                <input
                  id="waitlist-email"
                  type="email"
                  dir="ltr"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) {
                      setError('');
                    }
                  }}
                  placeholder="name@example.com"
                  aria-invalid={Boolean(error)}
                  aria-describedby={error ? 'waitlist-email-error' : undefined}
                  className="w-full rounded-lg border border-[#D4D4CE] bg-white px-4 py-3 text-sm text-[#18181B] placeholder:text-[#71717A] transition-colors focus:border-[#B87D14] focus:outline-none dark:border-[#27272A] dark:bg-[#111114] dark:text-[#F4F4F5] dark:focus:border-[#D9A441]"
                />
                {error && (
                  <p
                    id="waitlist-email-error"
                    role="alert"
                    className="mt-2 text-xs text-rose-600 dark:text-rose-400"
                  >
                    {error}
                  </p>
                )}
              </div>

              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#B87D14] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#9E6A10] dark:bg-[#D9A441] dark:text-[#09090B] dark:hover:bg-[#E5B65B] cursor-pointer"
              >
                <span>أخبرني عند الإطلاق</span>
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </button>

              {submittedEmail && (
                <div
                  role="status"
                  className="flex items-start gap-2.5 border-t border-[#E4E4DF] pt-4 text-xs text-[#3F3F46] dark:border-[#27272A] dark:text-[#E4E4E7]"
                >
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#B87D14] dark:text-[#D9A441]"
                    aria-hidden="true"
                  />
                  <span>
                    تم تسجيل بريدك{' '}
                    <span dir="ltr" className="font-mono text-[#B87D14] dark:text-[#D9A441]">
                      {submittedEmail}
                    </span>{' '}
                    بنجاح في قائمة المتابعة على هذا الجهاز.
                  </span>
                </div>
              )}

              {!submittedEmail && subscribers.length > 0 && (
                <p className="text-xs text-[#71717A] tabular-nums">
                  عدد العناوين المسجلة محليًا: {subscribers.length}
                </p>
              )}
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
