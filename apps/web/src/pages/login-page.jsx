import { useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Alert } from '../components/alert.jsx';
import { Brand } from '../components/brand.jsx';
import { Loading } from '../components/states.jsx';
import { LoginForm } from '../features/auth/components/login-form.jsx';
import { useAuth } from '../features/auth/hooks/auth-provider.jsx';
import { destinationAfterLogin } from '../utils/role-paths.js';
import styles from './login-page.module.css';

export function LoginPage() {
  const { status, user, endReason } = useAuth();
  const { state } = useLocation();

  useEffect(() => {
    document.title = 'Đăng nhập | MindTech LMS';
  }, []);

  if (status === 'loading') return <Loading label="Đang mở MindTech LMS..." />;
  if (user) return <Navigate to={destinationAfterLogin(user.role, state?.from)} replace />;

  return (
    <main className={styles.page}>
      <div className={styles.panel}>
        <Brand />
        <h1 className={styles.title}>Đăng nhập</h1>
        <p className={styles.lead}>Dùng tài khoản do trung tâm cấp.</p>
        {endReason === 'expired' && <Alert tone="warning">Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.</Alert>}
        <LoginForm />
        <a href="/" className={styles.landing}>
          Về trang giới thiệu
        </a>
      </div>
    </main>
  );
}
