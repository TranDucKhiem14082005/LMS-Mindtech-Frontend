import { Link } from 'react-router-dom';
import { BookOpen, CalendarDays, Clock, Star, Users } from 'lucide-react';
import { StatusBadge } from '../../components/badge.jsx';
import { ProgressBar } from '../../components/progress-bar.jsx';
import { formatSlots } from '../../features/schedule/calendar-dates.js';
import { t } from '../../i18n/i18n.js';
import { formatPercent, formatPeriod } from '../../utils/format.js';
import { CLASS_STATUS } from '../../utils/labels.js';
import styles from './teacher-pages.module.css';

function Line({ icon: Icon, children }) {
  return (
    <li className={styles.line}>
      <Icon size={20} aria-hidden="true" />
      <span>{children}</span>
    </li>
  );
}

function ClassCard({ item, showCourse }) {
  const { id, name, status, course, studentCount, openedLessonCount, lessonCount, averageCompletionPercent, averageBestPercent, weeklySlots = [] } = item;
  return (
    <li className={styles.card}>
      <div className={styles.cardHead}>
        <h3 className={styles.name}>
          <Link to={`/teacher/classes/${id}`} className={styles.link}>
            {name}
          </Link>
        </h3>
        <StatusBadge map={CLASS_STATUS} value={status} />
      </div>
      {showCourse && <p className={styles.course}>{course.name}</p>}
      <ul className={styles.lines}>
        <Line icon={Users}>{t('{studentCount} học sinh', { studentCount })}</Line>
        <Line icon={CalendarDays}>{formatPeriod(item)}</Line>
        {status !== 'finished' && <Line icon={Clock}>{weeklySlots.length > 0 ? formatSlots(weeklySlots) : t('Admin chưa đặt giờ học')}</Line>}
        {status !== 'upcoming' && (
          <>
            <Line icon={BookOpen}>
              {t('Đã mở {openedLessonCount}/{lessonCount} bài', { openedLessonCount, lessonCount })}
            </Line>
            <Line icon={Star}>{averageBestPercent === null ? t('Chưa có điểm ôn tập') : t('Điểm ôn tập trung bình {averageBestPercent}', { averageBestPercent: formatPercent(averageBestPercent) })}</Line>
          </>
        )}
      </ul>
      {status !== 'upcoming' && (
        <div className={styles.progress}>
          <p className={styles.label}>{t('Tiến độ trung bình')}</p>
          <ProgressBar label={t('Tiến độ trung bình {name}', { name })} percent={averageCompletionPercent ?? 0} text={formatPercent(averageCompletionPercent)} />
        </div>
      )}
    </li>
  );
}

export function ClassCards({ classes, showCourse = false }) {
  return (
    <ul className={styles.grid}>
      {classes.map((item) => (
        <ClassCard key={item.id} item={item} showCourse={showCourse} />
      ))}
    </ul>
  );
}
