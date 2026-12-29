import { Link } from 'react-router-dom';
import { CourseThumbnail } from './course-thumbnail.jsx';
import styles from './course-card.module.css';

export function CourseGrid({ children }) {
  return <ul className={styles.grid}>{children}</ul>;
}

export function CourseCard({ course, to, children }) {
  return (
    <li className={styles.card}>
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
