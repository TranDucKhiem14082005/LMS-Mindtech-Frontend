import { Link } from 'react-router-dom';
import { CalendarDays, GraduationCap, TriangleAlert, Users } from 'lucide-react';
import { ProgressBar } from '../../../components/progress-bar.jsx';
import { cx } from '../../../utils/class-names.js';
import { formatPeriod } from '../../../utils/format.js';
import { classTitle } from '../../../utils/labels.js';
import { ClassActions } from './class-actions.jsx';
import styles from './class-card.module.css';

const SHOWN_STUDENTS = 6;

function studentText(count, names) {
  if (count === 0) return 'Chưa có học sinh';
  if (names.length === 0) return `${count} học sinh`;
  const shown = names.slice(0, SHOWN_STUDENTS);
  const hidden = count - shown.length;
  return `${count} học sinh: ${shown.join(', ')}${hidden > 0 ? ` và ${hidden} em khác` : ''}`;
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
        <Fact icon={CalendarDays} label="Thời gian">
          {formatPeriod(courseClass)}
        </Fact>
        <Fact icon={needsTeacher && status !== 'finished' ? TriangleAlert : GraduationCap} isWarning={needsTeacher && status !== 'finished'} label="Giáo viên">
          {needsTeacher ? 'Chưa có giáo viên' : teachers.map(({ fullName }) => fullName).join(', ')}
        </Fact>
        <Fact icon={Users} label="Sĩ số">
          {studentText(studentCount, studentNames)}
        </Fact>
      </ul>
      <div className={styles.progress}>
        <p>
          Đã mở <strong>{openedLessonCount}/{lessonCount}</strong> bài
        </p>
        <ProgressBar label={`Tiến độ trung bình của ${classTitle(name)}`} percent={averageCompletionPercent} text={`Hoàn thành ${averageCompletionPercent}%`} />
      </div>
    </li>
  );
}
