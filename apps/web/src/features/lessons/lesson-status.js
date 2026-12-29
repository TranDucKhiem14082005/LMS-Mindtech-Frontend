import { CircleCheck, CirclePlay, Lock } from 'lucide-react';

export const LESSON_STATUS = {
  locked: { label: 'Chưa mở', icon: Lock, tone: 'neutral' },
  open: { label: 'Vào học', icon: CirclePlay, tone: 'cool' },
  completed: { label: 'Đã xong', icon: CircleCheck, tone: 'success' },
};

export const needsCompletionWarning = (lesson) => !lesson.hasQuiz && !lesson.completeOnView;
