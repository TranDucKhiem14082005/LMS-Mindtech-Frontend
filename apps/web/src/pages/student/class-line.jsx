import { GraduationCap, Hourglass, Users } from 'lucide-react';
import { Alert } from '../../components/alert.jsx';
import { StatusBadge } from '../../components/badge.jsx';
import { t } from '../../i18n/i18n.js';
import { CLASS_STATUS } from '../../utils/labels.js';
import styles from './student-pages.module.css';

export function ClassLine({ courseClass }) {
  if (!courseClass) {
    return (
      <p className={styles.classItem}>
        <Hourglass size={20} aria-hidden="true" />
        <span>{t('Em chờ trung tâm xếp lớp nhé.')}</span>
      </p>
    );
  }
  const { name, status, teachers = [] } = courseClass;
  return (
    <div className={styles.classLine}>
      <p className={styles.classItem}>
        <Users size={20} aria-hidden="true" />
        <span>
          <span className="sr-only">{t('Lớp của em:')} </span>
          {name}
        </span>
      </p>
      {teachers.length > 0 && (
        <p className={styles.classItem}>
          <GraduationCap size={20} aria-hidden="true" />
          <span>{t('Giáo viên: {teachers}', { teachers: teachers.join(', ') })}</span>
        </p>
      )}
      {status !== 'active' && <StatusBadge map={CLASS_STATUS} value={status} />}
    </div>
  );
}

const NOTICES = {
  upcoming: t('Lớp sắp bắt đầu học. Đến ngày học, giáo viên sẽ mở bài cho em.'),
  finished: t('Lớp đã kết thúc. Em vẫn xem lại được các bài đã mở.'),
};

export function ClassNotice({ courseClass }) {
  const text = courseClass ? NOTICES[courseClass.status] : t('Em chờ trung tâm xếp lớp nhé. Có lớp rồi, giáo viên sẽ mở bài cho em học.');
  return text ? <Alert className={styles.progress}>{text}</Alert> : null;
}
