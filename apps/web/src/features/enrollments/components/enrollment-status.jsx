import { Badge, StatusBadge } from '../../../components/badge.jsx';
import formStyles from '../../../components/form.module.css';
import { t } from '../../../i18n/i18n.js';
import { ENROLLMENT_STATUS } from '../../../utils/labels.js';
import styles from './enrollments.module.css';

export function EnrollmentStatus({ enrollment: { status, transferredTo } }) {
  return (
    <div className={styles.status}>
      <StatusBadge map={ENROLLMENT_STATUS} value={status} />
      {transferredTo && <div className={formStyles.muted}>{t('Đã chuyển sang {name}', { name: transferredTo.name })}</div>}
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
  return enrollment.status === 'granted' ? <Badge tone="warm">{t('Chưa xếp lớp')}</Badge> : '-';
}
