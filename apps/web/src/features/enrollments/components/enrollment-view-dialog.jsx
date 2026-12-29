import { StatusBadge } from '../../../components/badge.jsx';
import { Button } from '../../../components/button.jsx';
import { DetailList } from '../../../components/detail-list.jsx';
import { Dialog, DialogActions } from '../../../components/dialog.jsx';
import { formatDateTime } from '../../../utils/format.js';
import { ENROLLMENT_STATUS } from '../../../utils/labels.js';

export function EnrollmentViewDialog({ enrollment: { student, course, status, createdAt, grantedAt, revokedAt }, onClose }) {
  return (
    <Dialog title="Chi tiết đăng ký" onClose={onClose}>
      <DetailList
        items={[
          ['Học sinh', student.fullName],
          ['Tên tài khoản', student.username],
          ['Email', student.email],
          ['Khóa học', `${course.name} (${course.code})`],
          ['Trạng thái', <StatusBadge key="status" map={ENROLLMENT_STATUS} value={status} />],
          ['Đăng ký lúc', formatDateTime(createdAt)],
          ['Cấp quyền lúc', grantedAt && formatDateTime(grantedAt)],
          ['Thu hồi lúc', revokedAt && formatDateTime(revokedAt)],
        ]}
      />
      <DialogActions>
        <Button onClick={onClose}>Đóng</Button>
      </DialogActions>
    </Dialog>
  );
}
