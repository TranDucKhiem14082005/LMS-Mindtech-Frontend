import { APP_LINK, TRIAL_LINK } from '@mindtech/design-tokens/site-content.js';
import { t } from '../../i18n/i18n.js';

export const PAGE_LINKS = [
  ['/', t('Trang chủ')],
  ['/gioi-thieu', t('Trang Giới thiệu')],
  ['/khoa-hoc', t('Trang Khóa học')],
  ['/lo-trinh', t('Trang Lộ trình')],
  ['/hoat-dong', t('Trang Hoạt động')],
  ['/lien-he', t('Trang Liên hệ')],
  [TRIAL_LINK, t('Đăng ký học thử', { context: 'link' })],
  [APP_LINK, t('Vào học (đăng nhập)')],
];
export const isPageLink = (value) => PAGE_LINKS.some(([link]) => link === value);

// Khớp với site-content.schema.js của Backend.
const EXTERNAL = /^https:\/\/[^\s/]+\.\S+$/;
const ANY = /^(\/(?![/\\])\S*|https:\/\/[^\s/]+\.\S+|tel:\S+|mailto:\S+)$/;

export const externalLinkProblem = (value) => !EXTERNAL.test(value) && t('Liên kết phải bắt đầu bằng https://');
export const linkProblem = (value) => !ANY.test(value) && t('Liên kết phải bắt đầu bằng /, https://, tel: hoặc mailto: và không có khoảng trắng.');
