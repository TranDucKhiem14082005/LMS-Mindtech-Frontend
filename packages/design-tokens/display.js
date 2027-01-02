// Sáng/tối và ngôn ngữ nằm trong cookie để Landing, app và Backend cùng đọc được.
export const THEME_COOKIE = 'lms_theme';
export const LANGUAGE_COOKIE = 'lms_language';
// Người chưa đăng nhập vừa tự chọn: app lưu lựa chọn này vào tài khoản ở lần đăng nhập kế tiếp.
export const PENDING_COOKIE = 'lms_display_pending';

const ONE_YEAR = 365 * 24 * 60 * 60;

export function readCookie(name) {
  const found = document.cookie.split('; ').find((item) => item.startsWith(`${name}=`));
  return found ? decodeURIComponent(found.slice(name.length + 1)) : null;
}

export function writeCookie(name, value, maxAge = ONE_YEAR) {
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${maxAge}; samesite=lax`;
}

export const clearCookie = (name) => writeCookie(name, '', 0);

export const toLanguage = (value) => (value === 'en' ? 'en' : 'vi');
export const toTheme = (value) => (['light', 'dark', 'system'].includes(value) ? value : 'light');
