import { Pencil } from 'lucide-react';
import { Avatar } from '../../../components/avatar.jsx';
import { StatusBadge } from '../../../components/badge.jsx';
import { Button, ButtonLink } from '../../../components/button.jsx';
import { DetailList } from '../../../components/detail-list.jsx';
import { Dialog, DialogActions } from '../../../components/dialog.jsx';
import { t } from '../../../i18n/i18n.js';
import { formatDateTime } from '../../../utils/format.js';
import { ROLE_LABELS, USER_STATUS } from '../../../utils/labels.js';

export function UserViewDialog({ user, onClose }) {
  return (
    <Dialog title={user.fullName} onClose={onClose}>
      <Avatar user={user} large />
      <DetailList
        items={[
          [t('Vai trò'), ROLE_LABELS[user.role]],
          [t('Trạng thái'), <StatusBadge key="status" map={USER_STATUS} value={user.status} />],
          ['Email', user.email],
          [t('Tên tài khoản'), user.username],
          [t('Điện thoại'), user.phone],
          [t('Ngày tạo'), formatDateTime(user.createdAt)],
          [t('Cập nhật'), formatDateTime(user.updatedAt)],
        ]}
      />
      <DialogActions>
        <Button onClick={onClose}>{t('Đóng')}</Button>
        <ButtonLink to={`/admin/users/${user.id}`} variant="primary" icon={Pencil}>
          {t('Sửa')}
        </ButtonLink>
      </DialogActions>
    </Dialog>
  );
}
