// Mỗi ô trống trong câu hỏi điền từ được đánh dấu bằng từ 3 dấu gạch dưới liền nhau.
export const BLANK = '___';
const BLANK_PATTERN = /_{3,}/;

// "Robot có ___ bánh" -> ['Robot có ', ' bánh']: giữa hai phần liền nhau là một ô trống.
export const splitBlanks = (prompt) => prompt.split(BLANK_PATTERN);
export const countBlanks = (prompt) => splitBlanks(prompt).length - 1;
