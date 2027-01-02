// Chữ tiếng Việt trong code là khóa của từ điển; thiếu bản dịch thì hiện tiếng Việt.
const SLOT = /\{(\w+)(?:\|([^|}]*)\|([^}]*))?\}/g;

const isOne = (value) => Number(value) === 1;

// {count} là chỗ điền giá trị, {count|lesson|lessons} chọn từ số ít hoặc số nhiều.
function splitSlots(text, params) {
  const parts = [];
  let end = 0;
  for (const match of text.matchAll(SLOT)) {
    const [slot, name, one, other] = match;
    if (!Object.hasOwn(params, name)) continue;
    parts.push(text.slice(end, match.index), one === undefined ? params[name] : isOne(params[name]) ? one : other);
    end = match.index + slot.length;
  }
  return [...parts, text.slice(end)];
}

const lookUp = (dictionary, text, context) => (context && dictionary?.[`${text}@${context}`]) || dictionary?.[text] || text;

// params.context tách các nghĩa khác nhau của cùng một chữ, ví dụ khóa 'Sau@trang'.
export function translate(dictionary, text, params) {
  if (!params) return lookUp(dictionary, text);
  return splitSlots(lookUp(dictionary, text, params.context), params).map((part) => part ?? '').join('');
}

// Như translate nhưng giá trị điền vào có thể là phần tử React; trả về mảng các đoạn.
export const translateParts = (dictionary, text, params) => splitSlots(lookUp(dictionary, text, params.context), params).filter((part) => part !== '');
