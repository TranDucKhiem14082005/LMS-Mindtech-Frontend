import { CirclePlay, Lock } from 'lucide-react';
import { Badge } from '../../../components/badge.jsx';
import formStyles from '../../../components/form.module.css';
import { t } from '../../../i18n/i18n.js';
import { LESSON_STATUS, studentLessonState } from '../lesson-status.js';

export function OpenBadge({ isOpen }) {
  return isOpen ? (
    <Badge tone="cool" icon={CirclePlay}>
      {t('Đã mở')}
    </Badge>
  ) : (
    <Badge icon={Lock}>{t('Chưa mở')}</Badge>
  );
}

export function OpenClassesBadge({ count }) {
  if (!count) return <OpenBadge isOpen={false} />;
  return (
    <Badge tone="cool" icon={CirclePlay}>
      {t('Đã mở {count} lớp', { count })}
    </Badge>
  );
}

export function OpenCountBadge({ openCount = 0, classCount }) {
  if (!classCount) return null;
  return openCount > 0 ? (
    <Badge tone="cool" icon={CirclePlay}>
      {t('Đã mở cho {openCount}/{classCount} lớp', { openCount, classCount })}
    </Badge>
  ) : (
    <Badge icon={Lock}>{t('Chưa mở cho lớp nào')}</Badge>
  );
}

function StateBadge({ state }) {
  const { label, icon, tone } = LESSON_STATUS[state];
  return (
    <Badge tone={tone} icon={icon}>
      {state === 'open' ? t('Đã mở') : label}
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
