import { Link, useLocation } from 'react-router-dom';
import { Alert } from '../components/alert.jsx';
import { AuthFrame } from '../features/auth/components/auth-frame.jsx';
import { LoginForm } from '../features/auth/components/login-form.jsx';
import { useAuth } from '../features/auth/hooks/auth-provider.jsx';

export function LoginPage() {
  const { endReason } = useAuth();
  const { state } = useLocation();
  return (
    <AuthFrame
      title="Đăng nhập"
      lead="Dùng tài khoản do trung tâm cấp hoặc tài khoản em đã đăng ký."
      footer={
        <>
          Chưa có tài khoản?{' '}
          <Link to="/register" state={state}>
            Đăng ký tài khoản
          </Link>
        </>
      }
    >
      {endReason === 'expired' && <Alert tone="warning">Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.</Alert>}
      <LoginForm />
    </AuthFrame>
  );
}
