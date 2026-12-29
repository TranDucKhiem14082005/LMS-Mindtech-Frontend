import { courseImageName } from '@mindtech/design-tokens/course-image-name.js';
import { Picture } from './picture.jsx';
import styles from './course.module.css';

export function CourseImage({ course }) {
  if (course.hasThumbnail) {
    return <img className={styles.image} src={`/api/v1/public/courses/${course.id}/thumbnail`} alt="" loading="lazy" />;
  }
  return <Picture name={courseImageName(course)} className={styles.image} />;
}
