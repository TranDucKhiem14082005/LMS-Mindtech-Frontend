import { CircleCheck, CirclePlay, Lock } from 'lucide-react';
import { t } from '../../i18n/i18n.js';
import { formatDateTime } from '../../utils/format.js';

export const LESSON_STATUS = {
  locked: { label: t('Chưa mở'), icon: Lock, tone: 'neutral' },
  open: { label: t('Vào học'), icon: CirclePlay, tone: 'cool' },
  relocked: { label: t('Đang khóa'), icon: Lock, tone: 'neutral' },
  completed: { label: t('Đã xong'), icon: CircleCheck, tone: 'success' },
};

export function studentLessonState({ status, isOpen }) {
  if (isOpen) return status;
  return status === 'completed' ? 'relocked' : 'locked';
}

export const needsCompletionWarning = (lesson) => !lesson.hasQuiz && !lesson.hasSubmission && !lesson.completeOnView;

export const describeOpening = ({ openedAt, openedBy }) => t('Mở lúc {openedAt}{by}', { openedAt: formatDateTime(openedAt), by: openedBy ? t(' bởi {fullName}', { fullName: openedBy.fullName }) : '' });
