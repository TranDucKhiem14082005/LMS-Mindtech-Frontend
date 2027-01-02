import { useNavigate } from 'react-router-dom';
import { PageHeader } from '../../components/page-header.jsx';
import { createUser } from '../../features/users/api/users-api.js';
import { UserForm } from '../../features/users/components/user-form.jsx';
import { useApiMutation } from '../../hooks/use-api-mutation.js';
import styles from './user-create-page.module.css';
import { t } from '../../i18n/i18n.js';

export function UserCreatePage() {
  const navigate = useNavigate();
  const mutation = useApiMutation(createUser, {
    invalidate: ['users', 'dashboard'],
    toastError: false,
    successMessage: (user) => t('Đã tạo tài khoản {fullName}.', { fullName: user.fullName }),
    onSuccess: ({ id, role }) => navigate(role === 'student' ? `/admin/users/${id}` : '/admin/users'),
  });
  return (
    <div className={styles.page}>
      <PageHeader title={t('Tạo tài khoản')} backTo="/admin/users" backLabel={t('Tài khoản')} lead={t('Tạo xong tài khoản học sinh thì bổ sung khóa và xếp lớp ngay ở trang tiếp theo.')} />
      <UserForm mutation={mutation} />
    </div>
  );
}
