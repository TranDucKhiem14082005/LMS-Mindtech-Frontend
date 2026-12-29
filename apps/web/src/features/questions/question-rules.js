export const OPTION_LIMITS = {
  single_choice: { min: 2, max: 6 },
  true_false: { min: 2, max: 2 },
  multiple_choice: { min: 2, max: 8 },
  short_answer: { min: 1, max: 10 },
  matching: { min: 2, max: 8 },
};
export const TRUE_FALSE = ['Đúng', 'Sai'];
export const MAX_EXPLANATION = 5000;

const hasDuplicate = (texts) => new Set(texts).size < texts.length;

function choiceProblem(type, options) {
  const contents = options.map(({ content }) => content.trim());
  if (contents.some((content) => !content)) return 'Nhập nội dung cho mọi lựa chọn.';
  if (hasDuplicate(contents)) return 'Các lựa chọn không được trùng nhau.';
  const correctCount = options.filter(({ isCorrect }) => isCorrect).length;
  if (type === 'multiple_choice') return correctCount < 2 && 'Chọn ít nhất hai đáp án đúng.';
  return correctCount !== 1 && 'Chọn một đáp án đúng.';
}

function optionsProblem(type, options) {
  const contents = options.map(({ content }) => content.trim());
  if (type === 'short_answer') return contents.some((content) => !content) && 'Nhập nội dung cho mọi đáp án.';
  if (type !== 'matching') return choiceProblem(type, options);
  const matches = options.map(({ matchContent }) => matchContent.trim());
  if ([...contents, ...matches].some((content) => !content)) return 'Nhập đủ hai vế của mọi cặp.';
  if (hasDuplicate(contents)) return 'Các vế trái không được trùng nhau.';
  return hasDuplicate(matches) && 'Các vế phải không được trùng nhau.';
}

export function questionProblems({ type, prompt, points, options }) {
  const pointsNumber = Number(points);
  return {
    prompt: !prompt.trim() && 'Nhập câu hỏi.',
    points: !(Number.isInteger(pointsNumber) && pointsNumber >= 1 && pointsNumber <= 100) && 'Điểm là số nguyên từ 1 đến 100.',
    options: optionsProblem(type, options),
  };
}

export function toOptionBody(type, options) {
  return options.map(({ content, matchContent, isCorrect }) => {
    if (type === 'matching') return { content: content.trim(), matchContent: matchContent.trim() };
    return { content: content.trim(), isCorrect: type === 'short_answer' || isCorrect };
  });
}

export function describeAnswer({ type, options }) {
  if (type === 'matching') return options.map(({ content, matchContent }) => `${content} - ${matchContent}`).join('; ');
  return options
    .filter(({ isCorrect }) => isCorrect)
    .map(({ content }) => content)
    .join('; ');
}
