import { DeleteDialog } from '../../../components/delete-dialog.jsx';
import { t } from '../../../i18n/i18n.js';
import { deleteUser } from '../api/users-api.js';

export function DeleteUserDialog({ user, onDeleted, onClose }) {
  return (
    <DeleteDialog
      title={t('Xóa tài khoản?')}
      name={user.fullName}
      confirmLabel={t('Xóa tài khoản')}
      remove={() => deleteUser(user.id)}
      invalidate={['users', 'dashboard']}
      successMessage={t('Đã xóa tài khoản {fullName}.', { fullName: user.fullName })}
      onDeleted={onDeleted}
      onClose={onClose}
    >
      <p>{t('Tài khoản sẽ bị xóa hẳn và không khôi phục được.')}</p>
      <p>{t('Tài khoản đã có đăng ký, phân công hoặc dữ liệu học tập thì không xóa được. Hãy khóa tài khoản.')}</p>
    </DeleteDialog>
  );
}
