import { ChevronDown } from 'lucide-react';
import { CourseCurriculum, hasCurriculum } from './course-curriculum.jsx';
import styles from './course-info.module.css';
import { t } from '../../../i18n/i18n.js';

export const COURSE_PARTS = [
  ['description', t('Mô tả')],
  ['objectives', t('Mục tiêu')],
  ['audience', t('Đối tượng phù hợp')],
  ['prerequisites', t('Yêu cầu đầu vào')],
  ['overview', t('Nội dung tổng quan')],
];
const IN_CURRICULUM = ['objectives', 'audience'];

// Có khung chương trình thì mục tiêu và đối tượng đã nằm trong đó.
export const partsOf = (course) =>
  COURSE_PARTS.filter(([key]) => course[key] && !(hasCurriculum(course) && IN_CURRICULUM.includes(key))).map(([key, label]) => [label, course[key]]);

export function CourseInfo({ course }) {
  const parts = partsOf(course);
  const isStructured = hasCurriculum(course);
  if (parts.length === 0 && !isStructured) return null;
  return (
    <details className={styles.info}>
      <summary className={styles.summary}>
        {t('Giới thiệu khóa học')}
        <ChevronDown size={24} aria-hidden="true" />
      </summary>
      <div className={styles.parts}>
        {parts.length > 0 && (
          <dl>
            {parts.map(([label, text]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{text}</dd>
              </div>
            ))}
          </dl>
        )}
        {isStructured && <CourseCurriculum course={course} showModules={false} />}
      </div>
    </details>
  );
}
