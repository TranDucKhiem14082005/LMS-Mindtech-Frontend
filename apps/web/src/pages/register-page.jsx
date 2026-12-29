import { Link, useLocation } from 'react-router-dom';
import { AuthFrame } from '../features/auth/components/auth-frame.jsx';
import { RegisterForm } from '../features/auth/components/register-form.jsx';

export function RegisterPage() {
  const { state } = useLocation();
  return (
    <AuthFrame
      title="Đăng ký tài khoản"
      lead="Dành cho học sinh, phụ huynh dùng chung. Đăng ký xong là vào được ngay."
      footer={
        <>
          Đã có tài khoản?{' '}
          <Link to="/login" state={state}>
            Đăng nhập
          </Link>
        </>
      }
    >
      <RegisterForm />
    </AuthFrame>
  );
}
