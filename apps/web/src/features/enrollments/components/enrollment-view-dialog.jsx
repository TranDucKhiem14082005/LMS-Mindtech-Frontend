import { StatusBadge } from '../../../components/badge.jsx';
import { Button } from '../../../components/button.jsx';
import { DetailList } from '../../../components/detail-list.jsx';
import { Dialog, DialogActions } from '../../../components/dialog.jsx';
import { formatDateTime } from '../../../utils/format.js';
import { ENROLLMENT_STATUS } from '../../../utils/labels.js';
import { EnrollmentClass } from './enrollment-status.jsx';

export function EnrollmentViewDialog({ enrollment, onClose }) {
  const { student, course, status, transferredTo, createdAt, grantedAt, revokedAt } = enrollment;
  return (
    <Dialog title="Chi tiết đăng ký" onClose={onClose}>
      <DetailList
        items={[
          ['Học sinh', student.fullName],
          ['Tên tài khoản', student.username],
          ['Email', student.email],
          ['Khóa học', `${course.name} (${course.code})`],
          ['Lớp', (enrollment.class || status === 'granted') && <EnrollmentClass key="class" enrollment={enrollment} />],
          ['Trạng thái', <StatusBadge key="status" map={ENROLLMENT_STATUS} value={status} />],
          ['Đã chuyển sang', transferredTo?.name],
          ['Đăng ký lúc', formatDateTime(createdAt)],
          ['Cấp quyền lúc', grantedAt && formatDateTime(grantedAt)],
          ['Thu hồi lúc', revokedAt && formatDateTime(revokedAt)],
        ].filter(([, value]) => value)}
      />
      <DialogActions>
        <Button onClick={onClose}>Đóng</Button>
      </DialogActions>
    </Dialog>
  );
}
