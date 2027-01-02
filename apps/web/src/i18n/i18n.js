import { createElement, Fragment } from 'react';
import { LANGUAGE_COOKIE, readCookie, toLanguage } from '@mindtech/design-tokens/display.js';
import { translate, translateParts } from '@mindtech/design-tokens/i18n.js';

// Đổi ngôn ngữ thì tải lại trang, nên nhãn khai báo ngoài component cũng dịch đúng.
export const language = toLanguage(readCookie(LANGUAGE_COOKIE));
let dictionary = null;

// Phải xong trước khi nạp các module khác; người dùng tiếng Việt không tải từ điển.
export async function loadLanguage() {
  document.documentElement.lang = language;
  if (language === 'en') dictionary = (await import('./en/index.js')).default;
}

// t('Đã mở {count} bài', { count }). params.context phân biệt các nghĩa của cùng một chữ.
export const t = (text, params) => translate(dictionary, text, params);
// Đơn vị đứng sau một con số viết riêng, ví dụ <strong>3</strong> bài: tiếng Anh cần biết số ít hay số nhiều.
export const withCount = (unit, count) => translate(null, unit, { count });
// Như t, nhưng giá trị điền vào là phần tử React, ví dụ <strong>.
export const rich = (text, params) => translateParts(dictionary, text, params).map((part, index) => createElement(Fragment, { key: index }, part));
