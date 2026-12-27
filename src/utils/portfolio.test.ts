import test from 'node:test';
import assert from 'node:assert/strict';
import { PORTFOLIO_PROJECTS, SITE_BRAND } from '../data/projects';
import {
  buildMailtoUrl,
  buildWhatsAppUrl,
  countUniqueCategories,
  extractDisplayHost,
  filterProjects,
  getAdjacentProject,
  normalizeSearchText,
  validateEmail,
  validateInquiryForm,
} from './portfolio';
import { getNextTheme, resolveInitialTheme } from './theme';

test('catalog contains all 7 user-requested projects with exact live URLs', () => {
  assert.equal(PORTFOLIO_PROJECTS.length, 7);
  const byId = new Map(PORTFOLIO_PROJECTS.map((p) => [p.id, p.url]));
  assert.equal(byId.get('witcher-store'), 'https://witcherstore.wasmer.app/');
  assert.equal(byId.get('dar-alarqam'), 'https://dar-alarqam.wasmer.app/');
  assert.equal(byId.get('konooz-eltahina'), 'https://konooz-eltahina.wasmer.app/');
  assert.equal(byId.get('therock-gym'), 'https://therock-gym.wasmer.app/');
  assert.equal(byId.get('natata-game'), 'https://natata.wasmer.app/');
  assert.equal(byId.get('indomie-shop'), 'https://witcherstore.wasmer.app/');
  assert.equal(byId.get('wafora-app'), 'https://wafora.wasmer.app/');
});

test('normalizeSearchText handles Arabic hamza, ta marbuta, and whitespace', () => {
  assert.equal(normalizeSearchText('  دار الأرقام  '), 'دار الارقام');
  assert.equal(normalizeSearchText('لعبة النطاطة'), 'لعبه النطاطه');
  assert.equal(normalizeSearchText('WAFORA'), 'wafora');
});

test('filterProjects filters by category and Arabic/English query', () => {
  assert.equal(filterProjects(PORTFOLIO_PROJECTS, 'all', '').length, 7);
  assert.equal(filterProjects(PORTFOLIO_PROJECTS, 'food', '').length, 2);
  assert.equal(filterProjects(PORTFOLIO_PROJECTS, 'games', '').length, 1);

  const byArabicNoHamza = filterProjects(PORTFOLIO_PROJECTS, 'all', 'الارقام');
  assert.equal(byArabicNoHamza.length, 1);
  assert.equal(byArabicNoHamza[0].id, 'dar-alarqam');

  const byEnglish = filterProjects(PORTFOLIO_PROJECTS, 'all', 'wafora');
  assert.equal(byEnglish.length, 1);
  assert.equal(byEnglish[0].id, 'wafora-app');

  const empty = filterProjects(PORTFOLIO_PROJECTS, 'games', 'طحينة');
  assert.equal(empty.length, 0);
});

test('getAdjacentProject wraps cleanly forward and backward', () => {
  const first = PORTFOLIO_PROJECTS[0];
  const last = PORTFOLIO_PROJECTS[PORTFOLIO_PROJECTS.length - 1];

  assert.equal(getAdjacentProject(PORTFOLIO_PROJECTS, first.id, 'prev')?.id, last.id);
  assert.equal(getAdjacentProject(PORTFOLIO_PROJECTS, last.id, 'next')?.id, first.id);
  assert.equal(
    getAdjacentProject(PORTFOLIO_PROJECTS, first.id, 'next')?.id,
    PORTFOLIO_PROJECTS[1].id
  );
  assert.equal(getAdjacentProject([], first.id, 'next'), null);
});

test('extractDisplayHost returns clean hostname', () => {
  assert.equal(
    extractDisplayHost('https://konooz-eltahina.wasmer.app/'),
    'konooz-eltahina.wasmer.app'
  );
  assert.equal(extractDisplayHost('invalid-url'), 'invalid-url');
});

test('validateEmail accepts valid addresses and rejects invalid ones', () => {
  assert.equal(validateEmail('user@example.com').valid, true);
  assert.equal(validateEmail('').valid, false);
  assert.equal(validateEmail('not-an-email').valid, false);
  assert.equal(validateEmail('user@domain').valid, false);
});

test('validateInquiryForm validates required fields accurately', () => {
  const invalidErrors = validateInquiryForm({
    name: 'أ',
    contact: '12',
    projectType: 'متجر إلكتروني',
    details: 'قصير',
  });
  assert.ok(invalidErrors.name);
  assert.ok(invalidErrors.contact);
  assert.ok(invalidErrors.details);

  const validErrors = validateInquiryForm({
    name: 'محمود علي',
    contact: 'mahmoud@example.com',
    projectType: 'متجر إلكتروني',
    details: 'أريد متجرًا إلكترونيًا سريعًا لبيع الإكسسوارات الرقمية.',
  });
  assert.equal(Object.keys(validErrors).length, 0);
});

test('countUniqueCategories returns exact sector count', () => {
  assert.equal(countUniqueCategories(PORTFOLIO_PROJECTS), 6);
});

test('theme helpers resolve defaults and toggle cleanly', () => {
  assert.equal(resolveInitialTheme(null), 'dark');
  assert.equal(resolveInitialTheme('dark'), 'dark');
  assert.equal(resolveInitialTheme('light'), 'light');
  assert.equal(resolveInitialTheme('unknown'), 'dark');
  assert.equal(getNextTheme('dark'), 'light');
  assert.equal(getNextTheme('light'), 'dark');
});

test('Mahmoudi Tech brand and contact URLs are formatted properly', () => {
  assert.equal(SITE_BRAND.name, 'Mahmoudi Tech');
  assert.equal(SITE_BRAND.email, 'virusahlawy@gmail.com');
  assert.equal(SITE_BRAND.whatsappDisplay, '01010050851');
  assert.equal(
    buildWhatsAppUrl('01010050851'),
    'https://wa.me/201010050851'
  );
  assert.equal(
    buildWhatsAppUrl('01010050851', 'مرحبا'),
    'https://wa.me/201010050851?text=%D9%85%D8%B1%D8%AD%D8%A8%D8%A7'
  );
  assert.equal(
    buildMailtoUrl('virusahlawy@gmail.com'),
    'mailto:virusahlawy@gmail.com'
  );
});
