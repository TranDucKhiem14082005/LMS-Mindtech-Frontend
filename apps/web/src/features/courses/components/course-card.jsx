import { Link } from 'react-router-dom';
import { cx } from '../../../utils/class-names.js';
import { CourseThumbnail } from './course-thumbnail.jsx';
import styles from './course-card.module.css';

export function CourseGrid({ children }) {
  return <ul className={styles.grid}>{children}</ul>;
}

export function CourseCard({ course, to, index = 0, children }) {
  return (
    <li className={cx(styles.card, index % 2 === 0 ? styles.cool : styles.warm)}>
      <CourseThumbnail course={course} />
      <div>
        <h2 className={styles.name}>
          <Link to={to} className={styles.link}>
            {course.name}
          </Link>
        </h2>
        <p className={styles.code}>{course.code}</p>
      </div>
      {children}
    </li>
  );
}
