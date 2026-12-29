import { Link } from 'react-router-dom';
import { cx } from '../../../utils/class-names.js';
import { LESSON_STATUS } from '../lesson-status.js';
import styles from './student-roadmap.module.css';

function LessonRow({ lesson }) {
  const { label, icon: Icon } = LESSON_STATUS[lesson.status];
  const body = (
    <>
      <span className={styles.position} aria-hidden="true">
        {lesson.position}
      </span>
      <span className={styles.title}>
        <span className="sr-only">Bài {lesson.position}: </span>
        {lesson.title}
      </span>
      <span className={styles.status}>
        <Icon size={24} aria-hidden="true" />
        {label}
      </span>
    </>
  );
  const className = cx(styles.row, styles[lesson.status]);
  if (lesson.status === 'locked') return <div className={className}>{body}</div>;
  return (
    <Link className={className} to={`/student/lessons/${lesson.id}`}>
      {body}
    </Link>
  );
}

export function StudentRoadmap({ lessons }) {
  return (
    <ol className={styles.list}>
      {lessons.map((lesson) => (
        <li key={lesson.id}>
          <LessonRow lesson={lesson} />
        </li>
      ))}
    </ol>
  );
}
