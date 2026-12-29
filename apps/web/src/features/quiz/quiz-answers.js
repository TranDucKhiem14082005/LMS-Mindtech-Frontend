export const MAX_ANSWER_LENGTH = 500;

export function isAnswered({ type, options }, value) {
  if (!value) return false;
  if (type === 'multiple_choice') return value.length > 0;
  if (type === 'short_answer') return value.trim() !== '';
  if (type === 'matching') return options.every(({ id }) => value[id]);
  return true;
}

export function toAnswer({ id: questionId, type, options }, value) {
  if (type === 'multiple_choice') return { questionId, optionIds: value };
  if (type === 'short_answer') return { questionId, text: value.trim() };
  if (type === 'matching') return { questionId, pairs: options.map(({ id }) => ({ optionId: id, matchId: value[id] })) };
  return { questionId, optionId: value };
}
