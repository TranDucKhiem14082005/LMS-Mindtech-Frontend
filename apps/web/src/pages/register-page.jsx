import { Link, useLocation } from 'react-router-dom';
import { AuthFrame } from '../features/auth/components/auth-frame.jsx';
import { RegisterForm } from '../features/auth/components/register-form.jsx';
import { t } from '../i18n/i18n.js';

export function RegisterPage() {
  const { state } = useLocation();
  return (
    <AuthFrame
      title={t('Đăng ký tài khoản')}
      lead={t('Dành cho học sinh, phụ huynh dùng chung. Đăng ký xong là vào được ngay.')}
      footer={
        <>
          {t('Đã có tài khoản?')}{' '}
          <Link to="/login" state={state}>
            {t('Đăng nhập')}
          </Link>
        </>
      }
    >
      <RegisterForm />
    </AuthFrame>
  );
}
