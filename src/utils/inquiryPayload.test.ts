import test from 'node:test';
import assert from 'node:assert/strict';
import {
  checkRateLimit,
  escapeHtml,
  formatInquiryEmail,
  isValidEmailAddress,
  stripHeaderNewlines,
  validateServerInquiry,
} from './inquiryPayload';

test('validateServerInquiry validates fields and blocks oversized inputs', () => {
  const invalid = validateServerInquiry({
    name: 'أ',
    contact: '123',
    projectType: 'متجر إلكتروني',
    details: 'قصير',
  });
  assert.equal(invalid.ok, false);
  assert.ok(invalid.errors?.name);
  assert.ok(invalid.errors?.contact);
  assert.ok(invalid.errors?.details);

  const valid = validateServerInquiry({
    name: 'محمد أحمد',
    contact: 'client@example.com',
    projectType: 'متجر إلكتروني',
    details: 'أرغب في إنشاء متجر إلكتروني متكامل لبيع الملابس.',
  });
  assert.equal(valid.ok, true);
  assert.equal(valid.data?.isBot, false);
  assert.equal(valid.data?.projectType, 'متجر إلكتروني');
});

test('validateServerInquiry silently flags honeypot bot submissions', () => {
  const bot = validateServerInquiry({
    name: 'Spam',
    contact: 'bot@spam.com',
    details: 'Buy cheap links now!!',
    website: 'http://spam.example',
  });
  assert.equal(bot.ok, true);
  assert.equal(bot.data?.isBot, true);
});

test('validateServerInquiry normalizes unknown projectType safely', () => {
  const res = validateServerInquiry({
    name: 'سارة علي',
    contact: '01010050851',
    projectType: 'تصنيف عشوائي غير مسموح',
    details: 'أريد موقعًا شخصيًا احترافيًا لعرض أعمالي.',
  });
  assert.equal(res.ok, true);
  assert.equal(res.data?.projectType, 'مشروع مخصص آخر');
});

test('formatInquiryEmail escapes HTML and strips CR/LF from subject', () => {
  assert.equal(stripHeaderNewlines('hello\r\nBcc:evil@x.com'), 'hello Bcc:evil@x.com');
  assert.equal(escapeHtml('<script>alert("x")</script>'), '&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;');

  const email = formatInquiryEmail({
    name: '<b>أحمد</b>\r\n',
    contact: 'ahmed@example.com',
    projectType: 'متجر إلكتروني',
    details: 'تفاصيل <img src=x onerror=alert(1)>',
  });

  assert.equal(email.subject.includes('\r'), false);
  assert.equal(email.subject.includes('\n'), false);
  assert.equal(email.replyTo, 'ahmed@example.com');
  assert.equal(email.html.includes('<script>'), false);
  assert.equal(email.html.includes('<img'), false);
  assert.ok(email.html.includes('&lt;b&gt;أحمد&lt;/b&gt;'));
});

test('isValidEmailAddress validates replyTo emails accurately', () => {
  assert.equal(isValidEmailAddress('virusahlawy@gmail.com'), true);
  assert.equal(isValidEmailAddress('01010050851'), false);
});

test('checkRateLimit enforces per-IP window limits', () => {
  const bucket = new Map<string, number[]>();
  const now = 1_000_000;
  for (let i = 0; i < 5; i += 1) {
    assert.equal(checkRateLimit(bucket, '1.2.3.4', now + i * 1000, 5, 60_000), true);
  }
  assert.equal(checkRateLimit(bucket, '1.2.3.4', now + 6000, 5, 60_000), false);
  assert.equal(checkRateLimit(bucket, '1.2.3.4', now + 70_000, 5, 60_000), true);
});
