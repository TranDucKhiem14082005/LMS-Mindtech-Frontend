export const MIN_OPTIONS = 2;
export const MAX_OPTIONS = 6;
export const TRUE_FALSE = ['Đúng', 'Sai'];

export function questionProblems({ type, prompt, points, options, correctIndex }) {
  const contents = options.map((content) => content.trim());
  const pointsNumber = Number(points);
  let optionsProblem = null;
  if (type === 'single_choice' && contents.some((content) => !content)) optionsProblem = 'Nhập nội dung cho mọi lựa chọn.';
  else if (type === 'single_choice' && new Set(contents).size < contents.length) optionsProblem = 'Các lựa chọn không được trùng nhau.';
  else if (correctIndex === null) optionsProblem = 'Chọn một đáp án đúng.';
  return {
    prompt: !prompt.trim() && 'Nhập câu hỏi.',
    points: !(Number.isInteger(pointsNumber) && pointsNumber >= 1 && pointsNumber <= 100) && 'Điểm là số nguyên từ 1 đến 100.',
    options: optionsProblem,
  };
}
