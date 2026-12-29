import { cx } from '../../../utils/class-names.js';
import { defaultCourseImage } from '../course-images.js';
import styles from './course-thumbnail.module.css';

export function CourseThumbnail({ course, small = false, isPublic = false }) {
  const version = course.updatedAt ? `?v=${encodeURIComponent(course.updatedAt)}` : '';
  const src = course.hasThumbnail ? `/api/v1/${isPublic ? 'public/' : ''}courses/${course.id}/thumbnail${version}` : defaultCourseImage(course);
  return <img className={cx(styles.thumbnail, small && styles.small)} src={src} alt="" loading="lazy" />;
}
