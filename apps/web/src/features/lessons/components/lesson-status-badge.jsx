import { CirclePlay, Lock } from 'lucide-react';
import { Badge } from '../../../components/badge.jsx';
import formStyles from '../../../components/form.module.css';
import { LESSON_STATUS, studentLessonState } from '../lesson-status.js';

export function OpenBadge({ isOpen }) {
  return isOpen ? (
    <Badge tone="cool" icon={CirclePlay}>
      Đã mở
    </Badge>
  ) : (
    <Badge icon={Lock}>Chưa mở</Badge>
  );
}

export function OpenClassesBadge({ count }) {
  if (!count) return <OpenBadge isOpen={false} />;
  return (
    <Badge tone="cool" icon={CirclePlay}>
      Đã mở {count} lớp
    </Badge>
  );
}

export function OpenCountBadge({ openCount = 0, classCount }) {
  if (!classCount) return null;
  return openCount > 0 ? (
    <Badge tone="cool" icon={CirclePlay}>
      Đã mở cho {openCount}/{classCount} lớp
    </Badge>
  ) : (
    <Badge icon={Lock}>Chưa mở cho lớp nào</Badge>
  );
}

function StateBadge({ state }) {
  const { label, icon, tone } = LESSON_STATUS[state];
  return (
    <Badge tone={tone} icon={icon}>
      {state === 'open' ? 'Đã mở' : label}
    </Badge>
  );
}

export function StudentLessonBadge({ lesson }) {
  const state = studentLessonState(lesson);
  if (state !== 'relocked') return <StateBadge state={state} />;
  return (
    <span className={formStyles.inline}>
      <StateBadge state="completed" />
      <StateBadge state="relocked" />
    </span>
  );
}
