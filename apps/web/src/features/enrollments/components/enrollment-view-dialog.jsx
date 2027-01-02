import { StatusBadge } from '../../../components/badge.jsx';
import { Button } from '../../../components/button.jsx';
import { DetailList } from '../../../components/detail-list.jsx';
import { Dialog, DialogActions } from '../../../components/dialog.jsx';
import { t } from '../../../i18n/i18n.js';
import { formatDateTime } from '../../../utils/format.js';
import { ENROLLMENT_STATUS } from '../../../utils/labels.js';
import { EnrollmentClass } from './enrollment-status.jsx';

export function EnrollmentViewDialog({ enrollment, onClose }) {
  const { student, course, status, transferredTo, createdAt, grantedAt, revokedAt } = enrollment;
  return (
    <Dialog title={t('Chi tiết đăng ký')} onClose={onClose}>
      <DetailList
        items={[
          [t('Học sinh'), student.fullName],
          [t('Tên tài khoản'), student.username],
          ['Email', student.email],
          [t('Khóa học'), `${course.name} (${course.code})`],
          [t('Lớp'), (enrollment.class || status === 'granted') && <EnrollmentClass key="class" enrollment={enrollment} />],
          [t('Trạng thái'), <StatusBadge key="status" map={ENROLLMENT_STATUS} value={status} />],
          [t('Đã chuyển sang'), transferredTo?.name],
          [t('Đăng ký lúc'), formatDateTime(createdAt)],
          [t('Cấp quyền lúc'), grantedAt && formatDateTime(grantedAt)],
          [t('Thu hồi lúc'), revokedAt && formatDateTime(revokedAt)],
        ].filter(([, value]) => value)}
      />
      <DialogActions>
        <Button onClick={onClose}>{t('Đóng')}</Button>
      </DialogActions>
    </Dialog>
  );
}
