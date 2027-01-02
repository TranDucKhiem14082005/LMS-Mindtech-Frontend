import { clearCookie, LANGUAGE_COOKIE, PENDING_COOKIE, readCookie, THEME_COOKIE, toTheme, writeCookie } from '@mindtech/design-tokens/display.js';
import { language } from '../../i18n/i18n.js';
import { reloadPage } from '../../utils/reload-page.js';

const STORAGE_KEY = 'lms-appearance';
const darkQuery = () => window.matchMedia?.('(prefers-color-scheme: dark)');

export const DEFAULT_SETTINGS = { theme: 'light', textSize: 'normal', reduceMotion: false, mutedNotifications: [] };

function readStored() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY));
  } catch {
    return null;
  }
}

export function readAppearance() {
  const stored = { ...DEFAULT_SETTINGS, ...readStored() };
  return { ...stored, theme: toTheme(readCookie(THEME_COOKIE) ?? stored.theme) };
}

export function applyAppearance({ theme, textSize, reduceMotion }) {
  const root = document.documentElement;
  const isDark = theme === 'dark' || (theme === 'system' && Boolean(darkQuery()?.matches));
  root.dataset.theme = isDark ? 'dark' : 'light';
  root.dataset.textSize = textSize;
  root.dataset.reduceMotion = String(reduceMotion);
  writeCookie(THEME_COOKIE, theme);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ textSize, reduceMotion }));
  } catch {
    // Trình duyệt chặn lưu trữ thì vẫn áp dụng cho lần mở này.
  }
}

export function watchSystemTheme(listener) {
  const query = darkQuery();
  query?.addEventListener('change', listener);
  return () => query?.removeEventListener('change', listener);
}

// Trình duyệt chặn cookie thì không tải lại, tránh tải lại mãi.
export function saveLanguage(next) {
  writeCookie(LANGUAGE_COOKIE, next);
  if (next !== language && readCookie(LANGUAGE_COOKIE) === next) reloadPage();
}

const pendingFields = () => (readCookie(PENDING_COOKIE) ?? '').split('.').filter(Boolean);

// Lựa chọn lúc chưa đăng nhập (hoặc chưa lưu được) đi vào tài khoản ở lần đăng nhập kế tiếp.
export const markPending = (field) => writeCookie(PENDING_COOKIE, [...new Set([...pendingFields(), field])].join('.'));

export function takePending() {
  const current = { theme: readAppearance().theme, language };
  const fields = pendingFields().filter((field) => Object.hasOwn(current, field));
  clearCookie(PENDING_COOKIE);
  return fields.length > 0 ? Object.fromEntries(fields.map((field) => [field, current[field]])) : null;
}

export const textZoom = () => Number(getComputedStyle(document.documentElement).getPropertyValue('--text-zoom')) || 1;
