import { APP_LINK, TRIAL_LINK } from '@mindtech/design-tokens/site-content.js';

export const PAGE_LINKS = [
  ['/', 'Trang chủ'],
  ['/gioi-thieu', 'Trang Giới thiệu'],
  ['/khoa-hoc', 'Trang Khóa học'],
  ['/lo-trinh', 'Trang Lộ trình'],
  ['/hoat-dong', 'Trang Hoạt động'],
  ['/lien-he', 'Trang Liên hệ'],
  [TRIAL_LINK, 'Đăng ký học thử'],
  [APP_LINK, 'Vào học (đăng nhập)'],
];
export const isPageLink = (value) => PAGE_LINKS.some(([link]) => link === value);

// Khớp với site-content.schema.js của Backend.
const EXTERNAL = /^https:\/\/[^\s/]+\.\S+$/;
const ANY = /^(\/(?![/\\])\S*|https:\/\/[^\s/]+\.\S+|tel:\S+|mailto:\S+)$/;

export const externalLinkProblem = (value) => !EXTERNAL.test(value) && 'Liên kết phải bắt đầu bằng https://';
export const linkProblem = (value) => !ANY.test(value) && 'Liên kết phải bắt đầu bằng /, https://, tel: hoặc mailto: và không có khoảng trắng.';
