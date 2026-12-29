import { useState } from 'react';
import { Alert } from '../../../components/alert.jsx';
import { Button } from '../../../components/button.jsx';
import { TextField } from '../../../components/fields.jsx';
import { Form } from '../../../components/form.jsx';
import { useApiMutation } from '../../../hooks/use-api-mutation.js';
import { useForm } from '../../../hooks/use-form.js';
import { useFormErrors } from '../../../hooks/use-form-errors.js';
import { passwordProblem, userProblems } from '../../users/user-rules.js';
import { register } from '../api/auth-api.js';
import { messageOf } from '../error-message.js';

const EMPTY = { fullName: '', username: '', email: '', phone: '', password: '' };

export function RegisterForm({ onSent }) {
  const [showPassword, setShowPassword] = useState(false);
  const { values, bind } = useForm(EMPTY);
  const mutation = useApiMutation(register, { toastError: false, successMessage: 'Đã gửi đăng ký tài khoản.', onSuccess: onSent });
  const errors = useFormErrors(mutation.error, Object.keys(EMPTY));

  const submit = () => {
    if (!errors.check({ ...userProblems(values), password: passwordProblem(values.password) })) return;
    const entries = Object.entries(values).map(([key, value]) => [key, key === 'password' ? value : value.trim()]);
    mutation.mutate(Object.fromEntries(entries.filter(([, value]) => value)));
  };

  return (
    <Form onSubmit={submit} errors={errors.fields}>
      <Alert tone="error">{messageOf(mutation.error, errors.form)}</Alert>
      <TextField label="Họ và tên học sinh" required maxLength={200} autoComplete="name" error={errors.fields.fullName} {...bind('fullName')} />
      <TextField
        label="Tên tài khoản"
        hint="Dùng để đăng nhập. Chữ không dấu, số, dấu chấm, gạch dưới, gạch ngang"
        maxLength={50}
        autoComplete="username"
        autoCapitalize="none"
        spellCheck={false}
        error={errors.fields.username}
        {...bind('username')}
      />
      <TextField label="Email" type="email" hint="Cần có tên tài khoản hoặc email" autoComplete="email" error={errors.fields.email} {...bind('email')} />
      <TextField label="Số điện thoại phụ huynh" type="tel" hint="Không bắt buộc, để trung tâm liên hệ" autoComplete="tel" error={errors.fields.phone} {...bind('phone')} />
      <TextField label="Mật khẩu" type={showPassword ? 'text' : 'password'} hint="Ít nhất 8 ký tự" required autoComplete="new-password" error={errors.fields.password} {...bind('password')} />
      <Button variant="ghost" aria-pressed={showPassword} onClick={() => setShowPassword((shown) => !shown)}>
        {showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
      </Button>
      <Button type="submit" variant="primary" size="large" block loading={mutation.isPending}>
        Gửi đăng ký
      </Button>
    </Form>
  );
}
