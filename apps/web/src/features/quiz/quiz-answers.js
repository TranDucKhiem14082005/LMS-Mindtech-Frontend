export const MAX_ANSWER_LENGTH = 500;
export const MAX_ESSAY_LENGTH = 5000;

export function isAnswered({ type, options }, value) {
  if (!value) return false;
  if (type === 'multiple_choice') return value.length > 0;
  if (type === 'short_answer' || type === 'essay') return value.trim() !== '';
  if (type === 'matching') return options.every(({ id }) => value[id]);
  if (type === 'fill_blank') return options.every(({ id }) => value[id]?.trim());
  if (type === 'true_false_group') return options.every(({ id }) => value[id] !== undefined);
  return true;
}

export function toAnswer({ id: questionId, type, options }, value) {
  if (type === 'multiple_choice' || type === 'ordering') return { questionId, optionIds: value };
  if (type === 'short_answer' || type === 'essay') return { questionId, text: value.trim() };
  if (type === 'matching') return { questionId, pairs: options.map(({ id }) => ({ optionId: id, matchId: value[id] })) };
  if (type === 'fill_blank') return { questionId, blanks: options.map(({ id }) => ({ optionId: id, text: value[id].trim() })) };
  if (type === 'true_false_group') return { questionId, statements: options.map(({ id }) => ({ optionId: id, isTrue: value[id] })) };
  return { questionId, optionId: value };
}
