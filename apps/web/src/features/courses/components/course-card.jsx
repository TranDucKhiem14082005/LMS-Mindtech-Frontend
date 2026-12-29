import { Link } from 'react-router-dom';
import { CourseThumbnail } from './course-thumbnail.jsx';
import styles from './course-card.module.css';

export function CourseGrid({ children }) {
  return <ul className={styles.grid}>{children}</ul>;
}

export function CourseCard({ course, to, isPublic = false, children }) {
  return (
    <li className={styles.card}>
      <CourseThumbnail course={course} isPublic={isPublic} />
      <div>
        <h2 className={styles.name}>
          {to ? (
            <Link to={to} className={styles.link}>
              {course.name}
            </Link>
          ) : (
            course.name
          )}
        </h2>
        <p className={styles.code}>{course.code}</p>
      </div>
      {children}
    </li>
  );
}
