import { useApiMutation } from '../../../hooks/use-api-mutation.js';
import { updateUser } from '../api/users-api.js';

const DONE = { pending: 'Đã duyệt', active: 'Đã khóa', locked: 'Đã mở khóa' };

export function useUserStatus(onSuccess) {
  return useApiMutation((user) => updateUser(user.id, { status: user.status === 'active' ? 'locked' : 'active' }), {
    invalidate: ['users', 'user', 'dashboard'],
    toastError: false,
    successMessage: (saved, { status }) => `${DONE[status]} tài khoản ${saved.fullName}.`,
    onSuccess,
  });
}
