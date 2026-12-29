import { DeleteDialog } from '../../../components/delete-dialog.jsx';
import { deleteUser } from '../api/users-api.js';

export function DeleteUserDialog({ user, onDeleted, onClose }) {
  if (user.status === 'pending') {
    return (
      <DeleteDialog
        title="Từ chối tài khoản?"
        name={user.fullName}
        confirmLabel="Từ chối"
        remove={() => deleteUser(user.id)}
        invalidate={['users', 'dashboard']}
        successMessage={`Đã từ chối và xóa tài khoản ${user.fullName}.`}
        onDeleted={onDeleted}
        onClose={onClose}
      >
        <p>Tài khoản đang chờ duyệt sẽ bị xóa hẳn, không khôi phục được. Muốn vào học thì phải đăng ký lại.</p>
      </DeleteDialog>
    );
  }
  return (
    <DeleteDialog
      title="Xóa tài khoản?"
      name={user.fullName}
      confirmLabel="Xóa tài khoản"
      remove={() => deleteUser(user.id)}
      invalidate={['users', 'dashboard']}
      successMessage={`Đã xóa tài khoản ${user.fullName}.`}
      onDeleted={onDeleted}
      onClose={onClose}
    >
      <p>Tài khoản sẽ bị xóa hẳn và không khôi phục được.</p>
      <p>Tài khoản đã có đăng ký, phân công hoặc dữ liệu học tập thì không xóa được. Hãy khóa tài khoản.</p>
    </DeleteDialog>
  );
}
