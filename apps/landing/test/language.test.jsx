import { mergeSiteContent, SITE_DEFAULTS, siteTextsOf, translateSiteContent } from '@mindtech/design-tokens/site-content.js';
import { SITE_EN } from '@mindtech/design-tokens/site-content-en.js';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, expect, test, vi } from 'vitest';
import { LanguageProvider } from '../components/language.jsx';
import { SiteFooter } from '../components/site-footer.jsx';
import { SiteHeader } from '../components/site-header.jsx';
import { EN } from '../lib/en.js';
import { gradesOf, lengthOf, levelOf } from '../lib/group-courses.js';

const jar = vi.hoisted(() => ({}));
vi.mock('next/navigation', () => ({ usePathname: () => '/', useRouter: () => ({ refresh: () => {} }) }));
vi.mock('next/headers', () => ({ cookies: () => ({ get: (name) => jar[name] && { value: jar[name] } }) }));
beforeEach(() => Object.assign(jar, { lms_language: 'en' }));

const VIETNAMESE = /[àáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđ]/i;
const sourceOf = (folder) => readdirSync(folder, { withFileTypes: true }).flatMap(({ name }) => (/\.jsx?$/.test(name) ? [readFileSync(join(folder, name), 'utf8')] : name.includes('.') ? [] : sourceOf(join(folder, name))));

test('mọi câu của nội dung gốc và chữ cố định đều có bản tiếng Anh', () => {
  const missing = siteTextsOf(SITE_DEFAULTS).filter((text) => VIETNAMESE.test(text) && !SITE_EN[text]);
  expect(missing).toEqual([]);
  const used = ['app', 'components', 'lib'].flatMap(sourceOf).flatMap((code) => [...code.matchAll(/\bt\('((?:[^'\\]|\\.)*)'/g)].map(([, text]) => text));
  expect(used.filter((text) => !EN[text])).toEqual([]);
  expect([...Object.values(EN), ...Object.values(SITE_EN)].filter((text) => VIETNAMESE.test(text))).toEqual([]);
});

test('bản tiếng Anh gắn với câu: đổi thứ tự vẫn đúng, câu chưa dịch giữ tiếng Việt, liên kết không đổi', () => {
  const [first, second, ...rest] = SITE_DEFAULTS.home.programs;
  const site = mergeSiteContent({ home: { ...SITE_DEFAULTS.home, title: 'Câu mới', programs: [second, first, ...rest] } });
  const english = translateSiteContent(site, { 'home:en': { [second.name]: 'Coding for kids' } }, SITE_EN).home;
  expect(english.programs.map(({ name }) => name).slice(0, 2)).toEqual(['Coding for kids', 'Digital Fluency']);
  expect(english.programs[0]).toMatchObject({ image: 'coding', link: `/khoa-hoc?nhom=${encodeURIComponent('Lập trình')}` });
  expect([english.title, english.highlight, english.sections]).toEqual(['Câu mới', 'for the future', site.home.sections]);
});

test('đầu trang và chân trang tiếng Anh không còn chữ Việt, trừ tên ngôn ngữ', () => {
  const { layout, general } = translateSiteContent(mergeSiteContent(), {}, SITE_EN);
  const page = renderToStaticMarkup(
    <LanguageProvider language="en">
      <SiteHeader logo="logo" siteName={general.siteName} menu={layout.menu} buttons={layout.buttons} />
      <SiteFooter general={general} layout={layout} />
    </LanguageProvider>,
  );
  expect(page.replaceAll('Tiếng Việt', '')).not.toMatch(VIETNAMESE);
  expect(page).toContain('Book a trial class');
});

test('khối lớp, trình độ và thời lượng theo ngôn ngữ', () => {
  const course = { gradeFrom: 4, gradeTo: 6, level: 'basic', sessionCount: 1 };
  expect([gradesOf(course), levelOf(course), lengthOf(course), lengthOf({ overview: 'Thời lượng: 28 buổi' })]).toEqual(['Grades 4-6', 'Beginner', '1 session', '28 sessions']);
  jar.lms_language = 'vi';
  expect([gradesOf(course), lengthOf(course)]).toEqual(['Lớp 4-6', '1 buổi']);
});
