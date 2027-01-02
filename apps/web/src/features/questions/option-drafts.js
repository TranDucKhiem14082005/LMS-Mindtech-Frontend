import { countBlanks } from '../../utils/blanks.js';
import { OPTION_LIMITS, TRUE_FALSE } from './question-rules.js';

const MARKED_TYPES = ['single_choice', 'multiple_choice', 'true_false', 'true_false_group'];

let lastId = 0;
export const newOption = ({ content = '', matchContent, isCorrect = null, isNew = false } = {}) => ({ id: `option-${++lastId}`, content, matchContent: matchContent ?? '', isCorrect, isNew });

// Các dạng có danh sách dùng chung một bản nháp, nên đổi qua lại không mất nội dung đã nhập.
export const draftOf = (type) => (['true_false', 'fill_blank', 'essay'].includes(type) ? type : 'list');

export function fitOptions(type, options, prompt) {
  if (type === 'true_false' || type === 'essay') return options;
  if (type === 'fill_blank') return Array.from({ length: countBlanks(prompt) }, (_item, index) => options[index] ?? newOption());
  const filled = options.filter(({ content, matchContent }) => content.trim() || matchContent.trim());
  const firstCorrect = filled.find(({ isCorrect }) => isCorrect);
  const kept = filled.map((option) => ({ ...option, isNew: false, isCorrect: type === 'single_choice' && option.isCorrect ? option === firstCorrect : option.isCorrect }));
  return [...kept, ...Array.from({ length: Math.max(0, OPTION_LIMITS[type].min - kept.length) }, () => newOption())];
}

export function createDrafts(question) {
  const drafts = { list: [], true_false: TRUE_FALSE.map((content) => newOption({ content })), fill_blank: [], essay: [] };
  const { type, options, prompt } = question ?? { type: 'single_choice', options: [], prompt: '' };
  const loaded = options.map((option) => newOption({ ...option, isCorrect: MARKED_TYPES.includes(type) ? option.isCorrect : null }));
  return { ...drafts, [draftOf(type)]: fitOptions(type, loaded, prompt) };
}

// Ô nằm trước và sau chỗ vừa sửa giữ nguyên đáp án, chỉ ô ở chỗ sửa là mới.
export function syncBlanks(options, before, after, caret) {
  const count = countBlanks(after);
  const tail = before.endsWith(after.slice(caret)) ? after.slice(caret) : '';
  const limit = Math.min(before.length, after.length) - tail.length;
  let same = 0;
  while (same < limit && before[same] === after[same]) same += 1;
  const headCount = Math.min(countBlanks(after.slice(0, same)), count, options.length);
  const tailCount = Math.min(countBlanks(tail), count - headCount, options.length - headCount);
  return [
    ...options.slice(0, headCount),
    ...Array.from({ length: count - headCount - tailCount }, () => newOption()),
    ...options.slice(options.length - tailCount),
  ];
}
