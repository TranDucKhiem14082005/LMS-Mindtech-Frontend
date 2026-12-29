import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ButtonLink } from '../components/button.jsx';
import { AuthFrame } from '../features/auth/components/auth-frame.jsx';
import { RegisterForm } from '../features/auth/components/register-form.jsx';

export function RegisterPage() {
  const { state } = useLocation();
  const [isSent, setIsSent] = useState(false);

  if (isSent) {
    return (
      <AuthFrame key="sent" title="Đã gửi đăng ký" lead="Tài khoản đang chờ trung tâm duyệt. Trung tâm duyệt xong thì đăng nhập được bằng mật khẩu vừa đặt.">
        <ButtonLink ref={(link) => link?.focus()} variant="primary" size="large" block to="/login" state={state}>
          Về trang đăng nhập
        </ButtonLink>
      </AuthFrame>
    );
  }
  return (
    <AuthFrame
      title="Đăng ký tài khoản"
      lead="Dành cho học sinh, phụ huynh dùng chung. Trung tâm duyệt xong mới đăng nhập được."
      footer={
        <>
          Đã có tài khoản?{' '}
          <Link to="/login" state={state}>
            Đăng nhập
          </Link>
        </>
      }
    >
      <RegisterForm onSent={() => setIsSent(true)} />
    </AuthFrame>
  );
}
