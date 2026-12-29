import { useApiMutation } from '../../../hooks/use-api-mutation.js';
import { updateUser } from '../api/users-api.js';

export function useUserStatus(onSuccess) {
  return useApiMutation((user) => updateUser(user.id, { status: user.status === 'active' ? 'locked' : 'active' }), {
    invalidate: ['users', 'user'],
    toastError: false,
    successMessage: (user) => (user.status === 'locked' ? `Đã khóa tài khoản ${user.fullName}.` : `Đã mở khóa tài khoản ${user.fullName}.`),
    onSuccess,
  });
}
