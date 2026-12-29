import { ConfirmDialog } from '../../../components/dialog.jsx';
import { useUserStatus } from '../hooks/use-user-status.js';

export function UserStatusDialog({ user, onClose }) {
  const mutation = useUserStatus(onClose);
  const isLocking = user.status === 'active';
  return (
    <ConfirmDialog
      title={isLocking ? 'Khóa tài khoản?' : 'Mở khóa tài khoản?'}
      confirmLabel={isLocking ? 'Khóa tài khoản' : 'Mở khóa'}
      danger={isLocking}
      busy={mutation.isPending}
      error={mutation.error}
      onConfirm={() => mutation.mutate(user)}
      onClose={onClose}
    >
      <p>
        <strong>{user.fullName}</strong>{' '}
        {isLocking ? 'sẽ bị đăng xuất khỏi mọi thiết bị và không đăng nhập được cho tới khi mở khóa.' : 'sẽ đăng nhập lại được bằng mật khẩu hiện tại.'}
      </p>
    </ConfirmDialog>
  );
}
