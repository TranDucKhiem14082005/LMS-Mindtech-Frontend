import { useApiMutation } from '../../../hooks/use-api-mutation.js';
import { t } from '../../../i18n/i18n.js';
import { updateUser } from '../api/users-api.js';

const DONE = { active: t('Đã khóa'), locked: t('Đã mở khóa') };

export function useUserStatus(onSuccess) {
  return useApiMutation((user) => updateUser(user.id, { status: user.status === 'active' ? 'locked' : 'active' }), {
    invalidate: ['users', 'user', 'dashboard'],
    toastError: false,
    successMessage: (saved, { status }) => t('{status} tài khoản {fullName}.', { status: DONE[status], fullName: saved.fullName }),
    onSuccess,
  });
}
