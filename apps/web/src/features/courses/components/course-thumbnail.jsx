import { Bot } from 'lucide-react';
import { cx } from '../../../utils/class-names.js';
import styles from './course-thumbnail.module.css';

export function CourseThumbnail({ course, small = false }) {
  const className = cx(styles.thumbnail, small && styles.small);
  if (course.hasThumbnail) {
    const version = course.updatedAt ? `?v=${encodeURIComponent(course.updatedAt)}` : '';
    return <img className={className} src={`/api/v1/courses/${course.id}/thumbnail${version}`} alt="" loading="lazy" />;
  }
  return (
    <span className={className} aria-hidden="true">
      <Bot size={small ? 24 : 56} strokeWidth={1.5} />
    </span>
  );
}
