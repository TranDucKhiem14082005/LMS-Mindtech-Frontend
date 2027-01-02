import { externalLinkProblem, linkProblem } from './site-links.js';
import { t } from '../../i18n/i18n.js';

const DEFAULTS = { icon: 'star', image: 'digital' };
const PHONE = /^\+?[\d .-]{8,20}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const RAW_TYPES = ['courses', 'sections', 'checkbox'];
let sequence = 0;
const nextId = () => `item-${(sequence += 1)}`;

const splitLines = (value) => value.split('\n').map((line) => line.trim()).filter(Boolean);

const toValue = ({ type, fields }, value) => {
  if (type === 'lines') return value.join('\n');
  if (type === 'list') return value.map((item) => ({ id: nextId(), ...toValues(fields, item) }));
  return value;
};
const toContentValue = ({ type, fields }, value) => {
  if (type === 'lines') return splitLines(value);
  if (type === 'list') return value.map((item) => toContent(fields, item));
  if (RAW_TYPES.includes(type)) return value;
  return value.trim();
};
const initialOf = ({ type, isOptional, initial }) => {
  if (initial !== undefined) return initial;
  if (type === 'checkbox') return true;
  if (['list', 'courses', 'sections'].includes(type)) return [];
  return (!isOptional && DEFAULTS[type]) || '';
};

export const toValues = (fields, content) => Object.fromEntries(fields.map((field) => [field.name, toValue(field, content[field.name])]));
export const toContent = (fields, values) => Object.fromEntries(fields.map((field) => [field.name, toContentValue(field, values[field.name])]));
export const newItem = (fields) => ({ id: nextId(), ...Object.fromEntries(fields.map((field) => [field.name, initialOf(field)])) });

const lower = (label) => label.charAt(0).toLowerCase() + label.slice(1);

const FORMATS = {
  external: externalLinkProblem,
  phone: (value) => !PHONE.test(value) && t('Số điện thoại gồm 8 đến 20 chữ số, dấu cách, dấu chấm hoặc gạch ngang.'),
  email: (value) => !EMAIL.test(value) && t('Email không hợp lệ.'),
};

function problemOf({ label, type, required, format, max, maxLength }, value) {
  if (type === 'lines') {
    const items = splitLines(value);
    if (items.length > max) return t('Tối đa {max} dòng.', { max });
    return items.some((line) => line.length > 200) && t('Mỗi dòng tối đa 200 ký tự.');
  }
  if (['image', 'icon', ...RAW_TYPES].includes(type)) return null;
  const text = value.trim();
  if (!text) return required && (type === 'link' ? t('Chọn trang hoặc nhập liên kết.') : t('Nhập {label}.', { label: lower(label) }));
  if (maxLength && text.length > maxLength) return t('Tối đa {maxLength} ký tự.', { maxLength });
  return type === 'link' ? linkProblem(text) : FORMATS[format]?.(text);
}

// Khóa lỗi theo đúng dạng Backend trả về, ví dụ programs.2.name.
export function problemsOf(fields, values, prefix = '') {
  return Object.assign(
    {},
    ...fields.map((field) => {
      const path = `${prefix}${field.name}`;
      const value = values[field.name];
      if (field.type === 'list') return Object.assign({}, ...value.map((item, index) => problemsOf(field.fields, item, `${path}.${index}.`)));
      return { [path]: problemOf(field, value) };
    }),
  );
}

export const knownPaths = (fields, values) => Object.keys(problemsOf(fields, values));
