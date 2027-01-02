import { mergeSiteContent, SITE_DEFAULTS } from '@mindtech/design-tokens/site-content.js';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test, vi } from 'vitest';
import { ExtraBlocks } from '../components/extra-blocks.jsx';
import { LinkButtons } from '../components/link-buttons.jsx';
import { TrialCta } from '../components/sections.jsx';
import { SiteFooter } from '../components/site-footer.jsx';
import { SiteHeader } from '../components/site-header.jsx';
import { SiteLink } from '../components/site-link.jsx';
import { TrialForm } from '../components/trial-form.jsx';
import { APP_URL } from '../lib/config.js';
import { t } from '../lib/language.js';
import { isCurrentPage, resolveLink } from '../lib/links.js';
import { pageMetadata } from '../lib/page-metadata.js';
import { arrangeSections } from '../lib/sections.js';
import { failedMessage, trialFields, validate } from '../lib/trial-fields.js';

vi.mock('next/navigation', () => ({ usePathname: () => '/khoa-hoc/1', useRouter: () => ({ refresh: () => {} }) }));
vi.mock('next/headers', () => ({ cookies: () => ({ get: () => undefined }) }));

const html = (element) => renderToStaticMarkup(element);
const show = (...keys) => keys.map((key) => ({ key, isVisible: true }));
const has = (...keys) => Object.fromEntries(keys.map((key) => [key, () => null]));
const order = (...args) => arrangeSections(...args).map(({ key, tone }) => `${key}:${tone || 'trắng'}`);

test('loại liên kết quyết định thẻ và cách mở', () => {
  expect(html(<SiteLink link="/app/">A</SiteLink>)).toBe(`<a href="${APP_URL}">A</a>`);
  expect(html(<SiteLink link="https://a.vn/x">A</SiteLink>)).toBe('<a href="https://a.vn/x" target="_blank" rel="noreferrer">A</a>');
  expect(html(<SiteLink link="tel:0384">A</SiteLink>)).toBe('<a href="tel:0384">A</a>');
  expect(html(<SiteLink link="/khoa-hoc?q=a">A</SiteLink>)).toBe('<a href="/khoa-hoc?q=a">A</a>');
  expect(html(<SiteLink link="" className="x">A</SiteLink>)).toBe('<span class="x">A</span>');
  expect(['/app', '/app/login', '/apple', 'mailto:a@b.vn'].map((link) => resolveLink(link, 'https://lms.vn/app/'))).toEqual([
    { kind: 'app', href: 'https://lms.vn/app/' },
    { kind: 'app', href: 'https://lms.vn/app/login' },
    { kind: 'page', href: '/apple' },
    { kind: 'contact', href: 'mailto:a@b.vn' },
  ]);
});

test('mục menu đang mở', () => {
  const current = (link, path) => isCurrentPage(link, path);
  expect([current('/', '/'), current('/', '/khoa-hoc'), current('/khoa-hoc', '/khoa-hoc/1'), current('/khoa', '/khoa-hoc'), current('/lien-he#a', '/lien-he')]).toEqual([true, false, true, false, false]);
});

test('khối theo thứ tự Admin đặt, bỏ khối ẩn hoặc trống, nền xen kẽ theo khối còn lại', () => {
  const views = { ...has('strengths', 'concerns', 'programs', 'courses', 'learning', 'cta'), blocks: false };
  expect(order(SITE_DEFAULTS.home.sections, views)).toEqual(['strengths:trắng', 'concerns:trắng', 'programs:tinted', 'courses:trắng', 'learning:tinted', 'cta:trắng']);
  const custom = [...show('courses', 'cta', 'strengths'), { key: 'programs', isVisible: false }, ...show('blocks', 'learning')];
  expect(order(custom, views, 'tinted')).toEqual(['courses:tinted', 'cta:trắng', 'strengths:tinted', 'learning:trắng']);
  expect(order([], views)).toEqual([]);
});

test('bản lưu cũ thiếu trường mới vẫn đủ nút, nhãn và khối', () => {
  const site = mergeSiteContent({
    home: { title: 'Cũ', programs: [{ name: 'A', tagline: '', image: '', text: '' }], blocks: [{ title: 'B', text: 'C', image: '', link: '/khoa-hoc' }] },
    general: { siteName: undefined, ctaTitle: 'D', ctaText: '' },
  });
  expect(site.home.sections).toEqual(SITE_DEFAULTS.home.sections);
  expect(site.home.programs[0].link).toBe('');
  expect(html(<ExtraBlocks blocks={site.home.blocks} />)).toContain('aria-label="Xem thêm: B"');
  expect(html(<TrialCta content={site.general} />)).toContain('Đăng ký học thử');
});

test('nhãn nút trống thì không có nút', () => {
  expect(html(<ExtraBlocks blocks={[{ title: 'B', text: '', image: '', link: '/a', linkLabel: '' }]} />)).not.toContain('<a ');
  expect(html(<TrialCta content={{ ctaTitle: 'A', ctaText: '', ctaButton: '', ctaLink: '/a' }} />)).not.toContain('<a ');
  expect(html(<LinkButtons buttons={[]} />)).toBe('');
});

test('đầu trang: nút đầu danh sách đứng cuối, đánh dấu đúng mục menu', () => {
  const { menu, buttons } = SITE_DEFAULTS.layout;
  const page = html(<SiteHeader logo="logo" siteName="Trung tâm A" menu={menu} buttons={buttons} />);
  expect(page.indexOf('Đăng nhập')).toBeLessThan(page.indexOf('Đăng ký học thử'));
  expect(page.match(/aria-current="page"[^>]*>([^<]+)/)[1]).toBe('Khóa học');
  expect(page).toContain('Trung tâm A');
  expect(html(<SiteHeader logo="logo" siteName="A" menu={[]} buttons={[]} />)).not.toContain('<nav');
});

test('chân trang: phần trống thì ẩn', () => {
  const general = { ...SITE_DEFAULTS.general, slogan: '', phone: '', email: '', address: '', facebook: '', hours: [] };
  const empty = html(<SiteFooter general={general} layout={{ ...SITE_DEFAULTS.layout, copyright: '' }} />);
  expect(empty).not.toMatch(/<h2|<nav|<li|<p/);
  const full = html(<SiteFooter general={SITE_DEFAULTS.general} layout={{ ...SITE_DEFAULTS.layout, socialTitle: '', copyright: 'Bản quyền A' }} />);
  expect(full.match(/<h2/g)).toHaveLength(2);
  expect(full).toContain('Bản quyền A');
});

test('chân trang: mạng xã hội chỉ có biểu tượng, không còn cột liên kết của bản lưu cũ', () => {
  const layout = mergeSiteContent({ layout: { ...SITE_DEFAULTS.layout, footerTitle: 'Khám phá', footerLinks: [{ label: 'Lộ trình học', link: '/lo-trinh' }] } }).layout;
  const page = html(<SiteFooter general={SITE_DEFAULTS.general} layout={layout} />);
  expect(page).toContain('aria-label="Facebook"');
  expect(page).not.toMatch(/Khám phá|Lộ trình học|>Facebook</);
});

test('form học thử: nhãn, ô ẩn và thông báo lỗi theo nội dung', () => {
  const labels = { ...SITE_DEFAULTS.contact, formParent: 'Tên ba mẹ', formPhone: 'SĐT', hasEmail: false, hasMessage: false };
  const form = html(<TrialForm labels={labels} phone="" />);
  expect(form).toContain('Tên ba mẹ');
  expect(form).not.toMatch(/name="(email|message)"/);
  expect(html(<TrialForm labels={SITE_DEFAULTS.contact} phone="" />)).toMatch(/name="email".*name="message"/);
  expect(validate({ parentName: ' ', phone: '', studentName: 'B' }, trialFields(labels), t)).toEqual({ parentName: 'Nhập tên ba mẹ.', phone: 'Nhập SĐT.' });
  expect([failedMessage('0384', t), failedMessage('', t)]).toEqual(['Chưa gửi được đăng ký. Vui lòng thử lại hoặc gọi 0384.', 'Chưa gửi được đăng ký. Vui lòng thử lại sau ít phút.']);
});

test('tiêu đề trang: trống thì lấy tiêu đề và mô tả chung', () => {
  expect(pageMetadata({ seoTitle: 'A', seoText: 'B', title: 'C' }, { description: 'D' })).toEqual({ title: 'A', description: 'B' });
  expect(pageMetadata({ seoTitle: '', seoText: '', title: 'C' }, { description: 'D' })).toEqual({ title: 'C', description: 'D' });
});
