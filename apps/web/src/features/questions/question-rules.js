import { t } from '../../i18n/i18n.js';
import { countBlanks } from '../../utils/blanks.js';

export const OPTION_LIMITS = {
  single_choice: { min: 2, max: 6 },
  true_false: { min: 2, max: 2 },
  multiple_choice: { min: 2, max: 8 },
  short_answer: { min: 1, max: 10 },
  matching: { min: 2, max: 8 },
  ordering: { min: 3, max: 8 },
  true_false_group: { min: 2, max: 8 },
};
export const MAX_BLANKS = 10;
export const TRUE_FALSE = [t('Đúng'), t('Sai')];
export const MAX_EXPLANATION = 5000;
export const explanationLabel = (type) => (type === 'essay' ? t('Gợi ý đáp án') : t('Giải thích đáp án'));

const hasDuplicate = (texts) => new Set(texts).size < texts.length;
export const splitAnswers = (content) =>
  content
    .split('|')
    .map((answer) => answer.trim())
    .filter(Boolean);

function choiceProblem(type, contents, options) {
  if (contents.some((content) => !content)) return t('Nhập nội dung cho mọi lựa chọn.');
  if (hasDuplicate(contents)) return t('Các lựa chọn không được trùng nhau.');
  const correctCount = options.filter(({ isCorrect }) => isCorrect).length;
  if (type === 'multiple_choice') return correctCount < 2 && t('Chọn ít nhất hai đáp án đúng.');
  return correctCount !== 1 && t('Chọn một đáp án đúng.');
}

function matchingProblem(contents, options) {
  const matches = options.map(({ matchContent }) => matchContent.trim());
  if ([...contents, ...matches].some((content) => !content)) return t('Nhập đủ hai vế của mọi cặp.');
  if (hasDuplicate(contents)) return t('Các vế trái không được trùng nhau.');
  return hasDuplicate(matches) && t('Các vế phải không được trùng nhau.');
}

function optionsProblem(type, options) {
  if (type === 'essay') return false;
  if (type === 'fill_blank') return options.some(({ content }) => splitAnswers(content).length === 0) && t('Nhập đáp án cho mọi ô trống.');
  const { max } = OPTION_LIMITS[type];
  if (options.length > max) return t('Dạng này có tối đa {max} dòng. Hãy bỏ bớt {count} dòng.', { max, count: options.length - max });
  const contents = options.map(({ content }) => content.trim());
  if (type === 'short_answer') return contents.some((content) => !content) && t('Nhập nội dung cho mọi đáp án.');
  if (type === 'matching') return matchingProblem(contents, options);
  if (type === 'ordering') return contents.some((content) => !content) ? t('Nhập nội dung cho mọi mục.') : hasDuplicate(contents) && t('Các mục không được trùng nhau.');
  if (type === 'true_false_group') {
    if (contents.some((content) => !content)) return t('Nhập nội dung cho mọi ý.');
    if (hasDuplicate(contents)) return t('Các ý không được trùng nhau.');
    return options.some(({ isCorrect }) => typeof isCorrect !== 'boolean') && t('Chọn Đúng hoặc Sai cho mọi ý.');
  }
  return choiceProblem(type, contents, options);
}

function promptProblem(type, prompt) {
  if (!prompt.trim()) return t('Nhập câu hỏi.');
  if (type !== 'fill_blank') return false;
  const count = countBlanks(prompt);
  if (count === 0) return t('Chèn ít nhất một ô trống vào câu hỏi.');
  return count > MAX_BLANKS && t('Mỗi câu có tối đa {MAX_BLANKS} ô trống.', { MAX_BLANKS });
}

export function questionProblems({ type, prompt, points, options }) {
  const pointsNumber = Number(points);
  return {
    prompt: promptProblem(type, prompt),
    points: !(Number.isInteger(pointsNumber) && pointsNumber >= 1 && pointsNumber <= 100) && t('Điểm là số nguyên từ 1 đến 100.'),
    options: optionsProblem(type, options),
  };
}

export function toOptionBody(type, options) {
  if (type === 'essay') return [];
  return options.map(({ content, matchContent, isCorrect }) => {
    if (type === 'matching') return { content: content.trim(), matchContent: matchContent.trim() };
    if (type === 'fill_blank') return { content: splitAnswers(content).join('|') };
    if (type === 'ordering') return { content: content.trim() };
    return { content: content.trim(), isCorrect: type === 'short_answer' || Boolean(isCorrect) };
  });
}

export function describeAnswer({ type, options }) {
  if (type === 'essay') return null;
  if (type === 'matching') return options.map(({ content, matchContent }) => `${content} - ${matchContent}`).join('; ');
  if (type === 'fill_blank') return options.map(({ content }) => splitAnswers(content).join(t(' hoặc '))).join('; ');
  if (type === 'ordering') return options.map(({ content }, index) => `${index + 1}. ${content}`).join('; ');
  if (type === 'true_false_group') return options.map(({ content, isCorrect }) => `${content} - ${isCorrect ? t('Đúng') : t('Sai')}`).join('; ');
  return options
    .filter(({ isCorrect }) => isCorrect)
    .map(({ content }) => content)
    .join('; ');
}
