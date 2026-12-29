import { CirclePlay, Lock } from 'lucide-react';
import { Badge } from '../../../components/badge.jsx';
import { LESSON_STATUS } from '../lesson-status.js';

export function OpenBadge({ isOpen }) {
  return isOpen ? (
    <Badge tone="cool" icon={CirclePlay}>
      Đã mở
    </Badge>
  ) : (
    <Badge icon={Lock}>Chưa mở</Badge>
  );
}

export function StudentLessonBadge({ status }) {
  const { label, icon, tone } = LESSON_STATUS[status];
  return (
    <Badge tone={tone} icon={icon}>
      {status === 'open' ? 'Đã mở' : label}
    </Badge>
  );
}
