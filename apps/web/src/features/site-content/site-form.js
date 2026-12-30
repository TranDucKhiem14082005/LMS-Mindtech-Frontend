const DEFAULTS = { icon: 'star', image: 'digital' };
const LINK = /^https:\/\/[^\s/]+\.[^\s]+$/;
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
  if (type === 'courses') return value;
  return value.trim();
};

export const toValues = (fields, content) => Object.fromEntries(fields.map((field) => [field.name, toValue(field, content[field.name])]));
export const toContent = (fields, values) => Object.fromEntries(fields.map((field) => [field.name, toContentValue(field, values[field.name])]));
export const newItem = (fields) => ({ id: nextId(), ...Object.fromEntries(fields.map(({ name, type, isOptional }) => [name, (!isOptional && DEFAULTS[type]) || ''])) });

const lower = (label) => label.charAt(0).toLowerCase() + label.slice(1);

function problemOf({ label, type, required, isLink, max, maxLength }, value) {
  if (type === 'lines') {
    const items = splitLines(value);
    if (items.length > max) return `Tối đa ${max} dòng.`;
    return items.some((line) => line.length > 200) && 'Mỗi dòng tối đa 200 ký tự.';
  }
  if (['image', 'icon', 'courses'].includes(type)) return null;
  if (required && !value.trim()) return `Nhập ${lower(label)}.`;
  if (isLink && value.trim() && !LINK.test(value.trim())) return 'Liên kết phải bắt đầu bằng https://';
  return maxLength && value.trim().length > maxLength && `Tối đa ${maxLength} ký tự.`;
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
