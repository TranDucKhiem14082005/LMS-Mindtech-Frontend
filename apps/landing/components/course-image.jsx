import { Bot } from 'lucide-react';
import styles from './course.module.css';

export function CourseImage({ course }) {
  if (course.hasThumbnail) {
    return <img className={styles.image} src={`/api/v1/public/courses/${course.id}/thumbnail`} alt="" />;
  }
  return (
    <span className={styles.image} aria-hidden="true">
      <Bot size={64} strokeWidth={1.5} />
    </span>
  );
}
