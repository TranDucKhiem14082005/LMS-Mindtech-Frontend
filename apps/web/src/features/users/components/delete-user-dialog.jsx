import { DeleteDialog } from '../../../components/delete-dialog.jsx';
import { deleteUser } from '../api/users-api.js';

export function DeleteUserDialog({ user, onDeleted, onClose }) {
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
