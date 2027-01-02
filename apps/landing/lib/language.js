import { cookies } from 'next/headers';
import { LANGUAGE_COOKIE, THEME_COOKIE, toLanguage, toTheme } from '@mindtech/design-tokens/display.js';
import { translate } from '@mindtech/design-tokens/i18n.js';
import { EN } from './en.js';

// Chỉ dùng ở Server Component; component chạy trên trình duyệt dùng useText trong components/language.jsx.
export const getLanguage = () => toLanguage(cookies().get(LANGUAGE_COOKIE)?.value);
export const getTheme = () => toTheme(cookies().get(THEME_COOKIE)?.value);
export const t = (text, params) => translate(getLanguage() === 'en' ? EN : null, text, params);
