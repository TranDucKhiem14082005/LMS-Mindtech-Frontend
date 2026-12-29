import Link from 'next/link';
import { ArrowRight, Clock, GraduationCap } from 'lucide-react';
import { durationOf } from '../lib/group-courses.js';
import { CourseImage } from './course-image.jsx';
import styles from './course.module.css';

export function CourseGrid({ courses, headingLevel: Heading = 'h3' }) {
  return (
    <ul className={styles.grid}>
      {courses.map((course) => {
        const length = durationOf(course) ?? (course.lessonCount > 0 ? `${course.lessonCount} bài học` : null);
        return (
          <li key={course.id} className={styles.card}>
            <CourseImage course={course} />
            <div className={styles.cardBody}>
              {length && (
                <p className={styles.count}>
                  <Clock size={16} aria-hidden="true" />
                  {length}
                </p>
              )}
              <Heading className={styles.name}>
                <Link href={`/khoa-hoc/${course.id}`}>{course.name}</Link>
              </Heading>
              {course.audience && (
                <p className={styles.audience}>
                  <GraduationCap size={18} aria-hidden="true" />
                  <span>{course.audience}</span>
                </p>
              )}
              {course.description && <p className={styles.excerpt}>{course.description}</p>}
              <span className={styles.more} aria-hidden="true">
                Xem chi tiết <ArrowRight size={18} />
              </span>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
