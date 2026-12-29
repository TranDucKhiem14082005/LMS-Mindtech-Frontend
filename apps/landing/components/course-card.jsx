import Link from 'next/link';
import { CourseImage } from './course-image.jsx';
import styles from './course.module.css';

export function CourseGrid({ courses }) {
  return (
    <ul className={styles.grid}>
      {courses.map((course) => (
        <li key={course.id} className={styles.card}>
          <CourseImage course={course} />
          <div className={styles.cardBody}>
            {course.category && <p className={styles.category}>{course.category}</p>}
            <h3 className={styles.name}>
              <Link href={`/khoa-hoc/${course.id}`}>{course.name}</Link>
            </h3>
            {course.description && <p className={styles.excerpt}>{course.description}</p>}
            <p className={styles.count}>{course.lessonCount} bài học</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
