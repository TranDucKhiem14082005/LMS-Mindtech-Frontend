import { CircleCheck, CirclePlay, Lock } from 'lucide-react';
import { formatDateTime } from '../../utils/format.js';

export const LESSON_STATUS = {
  locked: { label: 'Chưa mở', icon: Lock, tone: 'neutral' },
  open: { label: 'Vào học', icon: CirclePlay, tone: 'cool' },
  relocked: { label: 'Đang khóa', icon: Lock, tone: 'neutral' },
  completed: { label: 'Đã xong', icon: CircleCheck, tone: 'success' },
};

export function studentLessonState({ status, isOpen }) {
  if (isOpen) return status;
  return status === 'completed' ? 'relocked' : 'locked';
}

export const needsCompletionWarning = (lesson) => !lesson.hasQuiz && !lesson.hasSubmission && !lesson.completeOnView;

export const describeOpening = ({ openedAt, openedBy }) => `Mở lúc ${formatDateTime(openedAt)}${openedBy ? ` bởi ${openedBy.fullName}` : ''}`;
