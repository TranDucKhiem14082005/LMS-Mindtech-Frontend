const STORAGE_KEY = 'lms-appearance';
const darkQuery = () => window.matchMedia?.('(prefers-color-scheme: dark)');

export const DEFAULT_SETTINGS = { theme: 'light', textSize: 'normal', reduceMotion: false, mutedNotifications: [] };

export function readAppearance() {
  try {
    return { ...DEFAULT_SETTINGS, ...JSON.parse(localStorage.getItem(STORAGE_KEY)) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function applyAppearance({ theme, textSize, reduceMotion }) {
  const root = document.documentElement;
  const isDark = theme === 'dark' || (theme === 'system' && Boolean(darkQuery()?.matches));
  root.dataset.theme = isDark ? 'dark' : 'light';
  root.dataset.textSize = textSize;
  root.dataset.reduceMotion = String(reduceMotion);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ theme, textSize, reduceMotion }));
  } catch {
    // Trình duyệt chặn lưu trữ thì vẫn áp dụng cho lần mở này.
  }
}

export function watchSystemTheme(listener) {
  const query = darkQuery();
  query?.addEventListener('change', listener);
  return () => query?.removeEventListener('change', listener);
}

export const textZoom = () => Number(getComputedStyle(document.documentElement).getPropertyValue('--text-zoom')) || 1;
