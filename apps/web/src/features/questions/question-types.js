import { Cable, CircleDot, ListChecks, ListOrdered, PenLine, RectangleEllipsis, SquareCheckBig, TextCursorInput, ToggleLeft } from 'lucide-react';
import { t } from '../../i18n/i18n.js';

export const TYPE_DETAILS = {
  single_choice: { icon: CircleDot, hint: t('Chọn một đáp án đúng') },
  true_false: { icon: ToggleLeft, hint: t('Xét một câu đúng hay sai') },
  multiple_choice: { icon: SquareCheckBig, hint: t('Chọn mọi đáp án đúng') },
  short_answer: { icon: TextCursorInput, hint: t('Tự gõ câu trả lời') },
  matching: { icon: Cable, hint: t('Nối vế trái với vế phải') },
  fill_blank: { icon: RectangleEllipsis, hint: t('Gõ từ còn thiếu') },
  ordering: { icon: ListOrdered, hint: t('Xếp lại cho đúng') },
  true_false_group: { icon: ListChecks, hint: t('Xét đúng sai từng ý') },
  essay: { icon: PenLine, hint: t('Viết bài, chấm tay') },
};
