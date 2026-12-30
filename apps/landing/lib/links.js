import { APP_LINK } from '@mindtech/design-tokens/site-content.js';
import { APP_URL } from './config.js';

export function resolveLink(link, appUrl = APP_URL) {
  if (link === APP_LINK || `${link}/` === APP_LINK) return { kind: 'app', href: appUrl };
  if (link.startsWith(APP_LINK)) return { kind: 'app', href: `${appUrl.replace(/\/$/, '')}/${link.slice(APP_LINK.length)}` };
  if (link.startsWith('/')) return { kind: 'page', href: link };
  if (/^(tel|mailto):/.test(link)) return { kind: 'contact', href: link };
  return { kind: 'external', href: link };
}

// Liên kết tới một vị trí trong trang (#...) không được coi là mục menu của trang đó.
export const isCurrentPage = (link, pathname) => pathname === link || (link !== '/' && pathname.startsWith(`${link}/`));
