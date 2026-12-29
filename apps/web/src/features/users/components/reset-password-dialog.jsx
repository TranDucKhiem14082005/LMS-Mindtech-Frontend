import { Alert } from '../../../components/alert.jsx';
import { Button } from '../../../components/button.jsx';
import { Dialog, DialogActions } from '../../../components/dialog.jsx';
import { TextField } from '../../../components/fields.jsx';
import { Form } from '../../../components/form.jsx';
import { useApiMutation } from '../../../hooks/use-api-mutation.js';
import { useForm } from '../../../hooks/use-form.js';
import { useFormErrors } from '../../../hooks/use-form-errors.js';
import { resetPassword } from '../api/users-api.js';
import { passwordProblem } from '../user-rules.js';

export function ResetPasswordDialog({ user, onClose }) {
  const { values, bind } = useForm({ password: '' });
  const mutation = useApiMutation((password) => resetPassword(user.id, password), {
    toastError: false,
    successMessage: `Đã đặt lại mật khẩu cho ${user.fullName}.`,
    onSuccess: onClose,
  });
  const errors = useFormErrors(mutation.error, ['password']);

  return (
    <Dialog title="Đặt lại mật khẩu" onClose={onClose} busy={mutation.isPending}>
      <Form errors={errors.fields} onSubmit={() => errors.check({ password: passwordProblem(values.password) }) && mutation.mutate(values.password)}>
        <p>
          <strong>{user.fullName}</strong> sẽ bị đăng xuất khỏi mọi thiết bị và phải dùng mật khẩu mới.
        </p>
        <Alert tone="error">{errors.form}</Alert>
        <TextField label="Mật khẩu mới" hint="Ít nhất 8 ký tự" autoComplete="new-password" spellCheck={false} required error={errors.fields.password} {...bind('password')} />
        <DialogActions>
          <Button onClick={onClose} disabled={mutation.isPending}>
            Hủy
          </Button>
          <Button type="submit" variant="primary" loading={mutation.isPending}>
            Đặt lại mật khẩu
          </Button>
        </DialogActions>
      </Form>
    </Dialog>
  );
}
