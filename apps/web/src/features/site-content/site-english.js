import { siteTextsOf, translationKey } from '@mindtech/design-tokens/site-content.js';
import { SITE_EN } from '@mindtech/design-tokens/site-content-en.js';

const VIETNAMESE = /[à-ỹđ]/i;

// Mỗi câu chỉ hiện một lần, ở khối đầu tiên có câu đó.
export function englishGroupsOf({ groups }, content) {
  const seen = new Set();
  return groups
    .map(({ id, title, fields }) => {
      const part = Object.fromEntries(fields.map(({ name }) => [name, content[name]]));
      const texts = siteTextsOf(part).filter((text) => /\p{L}/u.test(text) && !seen.has(text));
      texts.forEach((text) => seen.add(text));
      return { id, title, texts };
    })
    .filter(({ texts }) => texts.length > 0);
}

export const englishOf = (sections, page) => sections.find(({ key }) => key === translationKey(page));

// Câu không có dấu tiếng Việt thường là tên riêng, ví dụ Scratch: giữ nguyên, không tính là chưa dịch.
const builtInOf = (text) => SITE_EN[text] ?? (VIETNAMESE.test(text) ? '' : text);

export const toEnglishValues = (texts, saved = {}) => Object.fromEntries(texts.map((text) => [text, saved[text] ?? builtInOf(text)]));

// Chỉ gửi câu khác bản dịch có sẵn, để sau này bản có sẵn tốt hơn thì trang được dùng theo.
export const toEnglishContent = (values) =>
  Object.fromEntries(Object.entries(values).map(([text, value]) => [text, value.trim()]).filter(([text, value]) => value && value !== builtInOf(text)));

export const countMissing = (values) => Object.values(values).filter((value) => !value.trim()).length;
