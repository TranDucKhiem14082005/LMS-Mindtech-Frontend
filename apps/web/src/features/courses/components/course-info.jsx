import { ChevronDown } from 'lucide-react';
import styles from './course-info.module.css';

export const COURSE_PARTS = [
  ['description', 'Mô tả'],
  ['objectives', 'Mục tiêu'],
  ['audience', 'Đối tượng phù hợp'],
  ['prerequisites', 'Yêu cầu đầu vào'],
  ['overview', 'Nội dung tổng quan'],
];

export function CourseInfo({ course }) {
  const parts = COURSE_PARTS.filter(([key]) => course[key]);
  if (parts.length === 0) return null;
  return (
    <details className={styles.info}>
      <summary className={styles.summary}>
        Giới thiệu khóa học
        <ChevronDown size={24} aria-hidden="true" />
      </summary>
      <dl className={styles.parts}>
        {parts.map(([key, label]) => (
          <div key={key}>
            <dt>{label}</dt>
            <dd>{course[key]}</dd>
          </div>
        ))}
      </dl>
    </details>
  );
}
