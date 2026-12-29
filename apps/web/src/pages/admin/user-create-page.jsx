import { useNavigate } from 'react-router-dom';
import { PageHeader } from '../../components/page-header.jsx';
import { createUser } from '../../features/users/api/users-api.js';
import { UserForm } from '../../features/users/components/user-form.jsx';
import { useApiMutation } from '../../hooks/use-api-mutation.js';

export function UserCreatePage() {
  const navigate = useNavigate();
  const mutation = useApiMutation(createUser, {
    invalidate: ['users', 'dashboard'],
    toastError: false,
    successMessage: (user) => `Đã tạo tài khoản ${user.fullName}.`,
    onSuccess: () => navigate('/admin/users'),
  });
  return (
    <>
      <PageHeader title="Tạo tài khoản" backTo="/admin/users" backLabel="Tài khoản" />
      <UserForm mutation={mutation} />
    </>
  );
}
