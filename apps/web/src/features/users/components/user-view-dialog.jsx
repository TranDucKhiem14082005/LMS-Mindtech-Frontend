import { Pencil } from 'lucide-react';
import { Avatar } from '../../../components/avatar.jsx';
import { StatusBadge } from '../../../components/badge.jsx';
import { Button, ButtonLink } from '../../../components/button.jsx';
import { DetailList } from '../../../components/detail-list.jsx';
import { Dialog, DialogActions } from '../../../components/dialog.jsx';
import { formatDateTime } from '../../../utils/format.js';
import { ROLE_LABELS, USER_STATUS } from '../../../utils/labels.js';

export function UserViewDialog({ user, onClose }) {
  return (
    <Dialog title={user.fullName} onClose={onClose}>
      <Avatar user={user} large />
      <DetailList
        items={[
          ['Vai trò', ROLE_LABELS[user.role]],
          ['Trạng thái', <StatusBadge key="status" map={USER_STATUS} value={user.status} />],
          ['Email', user.email],
          ['Tên tài khoản', user.username],
          ['Điện thoại', user.phone],
          ['Ngày tạo', formatDateTime(user.createdAt)],
          ['Cập nhật', formatDateTime(user.updatedAt)],
        ]}
      />
      <DialogActions>
        <Button onClick={onClose}>Đóng</Button>
        <ButtonLink to={`/admin/users/${user.id}`} variant="primary" icon={Pencil}>
          Sửa
        </ButtonLink>
      </DialogActions>
    </Dialog>
  );
}
