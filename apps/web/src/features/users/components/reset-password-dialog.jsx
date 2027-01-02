import { Alert } from '../../../components/alert.jsx';
import { Button } from '../../../components/button.jsx';
import { Dialog, DialogActions } from '../../../components/dialog.jsx';
import { TextField } from '../../../components/fields.jsx';
import { Form } from '../../../components/form.jsx';
import { useApiMutation } from '../../../hooks/use-api-mutation.js';
import { useForm } from '../../../hooks/use-form.js';
import { useFormErrors } from '../../../hooks/use-form-errors.js';
import { rich, t } from '../../../i18n/i18n.js';
import { resetPassword } from '../api/users-api.js';
import { passwordProblem } from '../user-rules.js';

export function ResetPasswordDialog({ user, onClose }) {
  const { values, bind } = useForm({ password: '' });
  const mutation = useApiMutation((password) => resetPassword(user.id, password), {
    toastError: false,
    successMessage: t('Đã đặt lại mật khẩu cho {fullName}.', { fullName: user.fullName }),
    onSuccess: onClose,
  });
  const errors = useFormErrors(mutation.error, ['password']);

  return (
    <Dialog title={t('Đặt lại mật khẩu')} onClose={onClose} busy={mutation.isPending}>
      <Form errors={errors.fields} onSubmit={() => errors.check({ password: passwordProblem(values.password) }) && mutation.mutate(values.password)}>
        <p>
          {rich('{name} sẽ bị đăng xuất khỏi mọi thiết bị và phải dùng mật khẩu mới.', { name: <strong>{user.fullName}</strong> })}
        </p>
        <Alert tone="error">{errors.form}</Alert>
        <TextField label={t('Mật khẩu mới')} hint={t('Ít nhất 8 ký tự')} autoComplete="new-password" spellCheck={false} required error={errors.fields.password} {...bind('password')} />
        <DialogActions>
          <Button onClick={onClose} disabled={mutation.isPending}>
            {t('Hủy')}
          </Button>
          <Button type="submit" variant="primary" loading={mutation.isPending}>
            {t('Đặt lại mật khẩu')}
          </Button>
        </DialogActions>
      </Form>
    </Dialog>
  );
}
