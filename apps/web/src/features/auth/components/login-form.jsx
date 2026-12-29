import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Alert } from '../../../components/alert.jsx';
import { Button } from '../../../components/button.jsx';
import { TextField } from '../../../components/fields.jsx';
import { Form } from '../../../components/form.jsx';
import { useForm } from '../../../hooks/use-form.js';
import { useFormErrors } from '../../../hooks/use-form-errors.js';
import { useAuth } from '../hooks/auth-provider.jsx';

function messageOf(error, formMessage) {
  if (error?.code === 'RATE_LIMITED' && error.retryAfter) {
    return `${error.message} Thử lại sau khoảng ${Math.ceil(error.retryAfter / 60)} phút.`;
  }
  return formMessage;
}

export function LoginForm() {
  const { login } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const { values, bind } = useForm({ identifier: '', password: '' });
  const mutation = useMutation({ mutationFn: login });
  const errors = useFormErrors(mutation.error, ['identifier', 'password']);

  const submit = () => {
    const isValid = errors.check({
      identifier: !values.identifier.trim() && 'Nhập email hoặc tên tài khoản.',
      password: !values.password && 'Nhập mật khẩu.',
    });
    if (isValid) mutation.mutate({ identifier: values.identifier.trim(), password: values.password });
  };

  return (
    <Form onSubmit={submit} errors={errors.fields}>
      <Alert tone="error">{messageOf(mutation.error, errors.form)}</Alert>
      <TextField label="Email hoặc tên tài khoản" autoComplete="username" autoCapitalize="none" spellCheck={false} error={errors.fields.identifier} {...bind('identifier')} />
      <TextField label="Mật khẩu" type={showPassword ? 'text' : 'password'} autoComplete="current-password" error={errors.fields.password} {...bind('password')} />
      <Button variant="ghost" aria-pressed={showPassword} onClick={() => setShowPassword((shown) => !shown)}>
        {showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
      </Button>
      <Button type="submit" variant="primary" size="large" block loading={mutation.isPending}>
        Đăng nhập
      </Button>
    </Form>
  );
}
