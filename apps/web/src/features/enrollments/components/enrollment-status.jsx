import { Badge, StatusBadge } from '../../../components/badge.jsx';
import formStyles from '../../../components/form.module.css';
import { ENROLLMENT_STATUS } from '../../../utils/labels.js';
import styles from './enrollments.module.css';

export function EnrollmentStatus({ enrollment: { status, transferredTo } }) {
  return (
    <div className={styles.status}>
      <StatusBadge map={ENROLLMENT_STATUS} value={status} />
      {transferredTo && <div className={formStyles.muted}>Đã chuyển sang {transferredTo.name}</div>}
    </div>
  );
}

export function CourseAndClass({ enrollment }) {
  return (
    <div>
      {enrollment.course.name}
      {(enrollment.class || enrollment.status === 'granted') && (
        <div className={formStyles.muted}>
          <EnrollmentClass enrollment={enrollment} />
        </div>
      )}
    </div>
  );
}

export function EnrollmentClass({ enrollment }) {
  if (enrollment.class) return enrollment.class.name;
  return enrollment.status === 'granted' ? <Badge tone="warm">Chưa xếp lớp</Badge> : '-';
}
