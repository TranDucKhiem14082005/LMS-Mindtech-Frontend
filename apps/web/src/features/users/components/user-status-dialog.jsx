import { ConfirmDialog } from '../../../components/dialog.jsx';
import { useUserStatus } from '../hooks/use-user-status.js';

export function UserStatusDialog({ user, onClose }) {
  const mutation = useUserStatus(onClose);
  const isLocking = user.status === 'active';
  if (user.status === 'pending') {
    return (
      <ConfirmDialog title="Duyệt tài khoản?" confirmLabel="Duyệt tài khoản" busy={mutation.isPending} error={mutation.error} onConfirm={() => mutation.mutate(user)} onClose={onClose}>
        <p>
          <strong>{user.fullName}</strong> ({[user.email, user.username].filter(Boolean).join(', ')}) sẽ đăng nhập được với vai trò học sinh.
        </p>
        <p>Duyệt tài khoản chưa cho vào khóa học nào. Bạn cấp quyền khóa học riêng ở mục Đăng ký.</p>
      </ConfirmDialog>
    );
  }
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
