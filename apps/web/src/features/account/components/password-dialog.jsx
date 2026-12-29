import { Alert } from '../../../components/alert.jsx';
import { Button } from '../../../components/button.jsx';
import { Dialog, DialogActions } from '../../../components/dialog.jsx';
import { TextField } from '../../../components/fields.jsx';
import { Form } from '../../../components/form.jsx';
import { useApiMutation } from '../../../hooks/use-api-mutation.js';
import { useForm } from '../../../hooks/use-form.js';
import { useFormErrors } from '../../../hooks/use-form-errors.js';
import { passwordProblem } from '../../users/user-rules.js';
import { changePassword } from '../api/account-api.js';

export function PasswordDialog({ onClose }) {
  const { values, bind } = useForm({ currentPassword: '', newPassword: '', repeat: '' });
  const mutation = useApiMutation(changePassword, {
    toastError: false,
    successMessage: 'Đã đổi mật khẩu. Các thiết bị khác đã bị đăng xuất.',
    onSuccess: onClose,
  });
  const errors = useFormErrors(mutation.error, ['currentPassword', 'newPassword']);
  const submit = () => {
    const isValid = errors.check({
      currentPassword: !values.currentPassword && 'Nhập mật khẩu hiện tại.',
      newPassword: passwordProblem(values.newPassword),
      repeat: values.repeat !== values.newPassword && 'Hai lần nhập mật khẩu mới chưa giống nhau.',
    });
    if (isValid) mutation.mutate({ currentPassword: values.currentPassword, newPassword: values.newPassword });
  };
  return (
    <Dialog title="Đổi mật khẩu" onClose={onClose} busy={mutation.isPending}>
      <Form onSubmit={submit} errors={errors.fields}>
        <Alert tone="error">{errors.form}</Alert>
        <TextField label="Mật khẩu hiện tại" type="password" autoComplete="current-password" required error={errors.fields.currentPassword} {...bind('currentPassword')} />
        <TextField label="Mật khẩu mới" type="password" hint="Ít nhất 8 ký tự" autoComplete="new-password" required error={errors.fields.newPassword} {...bind('newPassword')} />
        <TextField label="Nhập lại mật khẩu mới" type="password" autoComplete="new-password" required error={errors.fields.repeat} {...bind('repeat')} />
        <DialogActions>
          <Button onClick={onClose} disabled={mutation.isPending}>
            Hủy
          </Button>
          <Button type="submit" variant="primary" loading={mutation.isPending}>
            Đổi mật khẩu
          </Button>
        </DialogActions>
      </Form>
    </Dialog>
  );
}
