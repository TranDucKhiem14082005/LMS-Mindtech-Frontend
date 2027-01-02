import { Cable, CircleDot, ListChecks, ListOrdered, PenLine, RectangleEllipsis, SquareCheckBig, TextCursorInput, ToggleLeft } from 'lucide-react';

export const TYPE_DETAILS = {
  single_choice: { icon: CircleDot, hint: 'Chọn một đáp án đúng' },
  true_false: { icon: ToggleLeft, hint: 'Xét một câu đúng hay sai' },
  multiple_choice: { icon: SquareCheckBig, hint: 'Chọn mọi đáp án đúng' },
  short_answer: { icon: TextCursorInput, hint: 'Tự gõ câu trả lời' },
  matching: { icon: Cable, hint: 'Nối vế trái với vế phải' },
  fill_blank: { icon: RectangleEllipsis, hint: 'Gõ từ còn thiếu' },
  ordering: { icon: ListOrdered, hint: 'Xếp lại cho đúng' },
  true_false_group: { icon: ListChecks, hint: 'Xét đúng sai từng ý' },
  essay: { icon: PenLine, hint: 'Viết bài, chấm tay' },
};
