import { Link } from 'react-router-dom';
import { CalendarDays, GraduationCap, TriangleAlert, Users } from 'lucide-react';
import { ProgressBar } from '../../../components/progress-bar.jsx';
import { rich, t } from '../../../i18n/i18n.js';
import { cx } from '../../../utils/class-names.js';
import { formatPeriod } from '../../../utils/format.js';
import { classTitle } from '../../../utils/labels.js';
import { ClassActions } from './class-actions.jsx';
import styles from './class-card.module.css';

const SHOWN_STUDENTS = 6;

function studentText(count, names) {
  if (count === 0) return t('Chưa có học sinh');
  if (names.length === 0) return t('{count} học sinh', { count });
  const shown = names.slice(0, SHOWN_STUDENTS);
  const hidden = count - shown.length;
  return t('{count} học sinh: {shown}{more}', { count, shown: shown.join(', '), more: hidden > 0 ? t(' và {hidden} em khác', { hidden }) : '' });
}

function Fact({ icon: Icon, isWarning, label, children }) {
  return (
    <li className={cx(styles.fact, isWarning && styles.warning)}>
      <Icon size={20} aria-hidden="true" />
      <span>
        <span className="sr-only">{label}: </span>
        {children}
      </span>
    </li>
  );
}

export function ClassCard({ courseClass, studentNames }) {
  const { id, name, course, teachers, status, studentCount, openedLessonCount, lessonCount, averageCompletionPercent } = courseClass;
  const needsTeacher = teachers.length === 0;
  return (
    <li className={styles.card}>
      <div className={styles.head}>
        <h4 className={styles.name}>
          <Link to={`/admin/courses/${course.id}/classes/${id}`} className={styles.link}>
            {name}
          </Link>
        </h4>
        <div className={styles.actions}>
          <ClassActions courseClass={courseClass} />
        </div>
      </div>
      <ul className={styles.facts}>
        <Fact icon={CalendarDays} label={t('Thời gian')}>
          {formatPeriod(courseClass)}
        </Fact>
        <Fact icon={needsTeacher && status !== 'finished' ? TriangleAlert : GraduationCap} isWarning={needsTeacher && status !== 'finished'} label={t('Giáo viên', { context: 'many' })}>
          {needsTeacher ? t('Chưa có giáo viên') : teachers.map(({ fullName }) => fullName).join(', ')}
        </Fact>
        <Fact icon={Users} label={t('Sĩ số')}>
          {studentText(studentCount, studentNames)}
        </Fact>
      </ul>
      <div className={styles.progress}>
        <p>
          {rich('Đã mở {progress} bài', { progress: <strong>{openedLessonCount}/{lessonCount}</strong> })}
        </p>
        <ProgressBar label={t('Tiến độ trung bình của {name}', { name: classTitle(name) })} percent={averageCompletionPercent} text={t('Hoàn thành {averageCompletionPercent}%', { averageCompletionPercent })} />
      </div>
    </li>
  );
}
