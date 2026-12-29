import hero from '@mindtech/design-tokens/images/hero.webp';
import { useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Brand } from '../../../components/brand.jsx';
import { Loading } from '../../../components/states.jsx';
import { destinationAfterLogin } from '../../../utils/role-paths.js';
import { useAuth } from '../hooks/auth-provider.jsx';
import styles from './auth-frame.module.css';

const LANDING_URL = import.meta.env.VITE_LANDING_URL || (import.meta.env.DEV ? 'http://localhost:3000/' : '/');

export function AuthFrame({ title, lead, footer, children }) {
  const { status, user } = useAuth();
  const { state } = useLocation();

  useEffect(() => {
    document.title = `${title} | MindTech LMS`;
  }, [title]);

  if (status === 'loading') return <Loading label="Đang mở MindTech LMS..." />;
  if (user) return <Navigate to={destinationAfterLogin(user.role, state?.from)} replace />;

  return (
    <main className={styles.page}>
      <div className={styles.art} aria-hidden="true">
        <p className={styles.slogan}>Khơi nguồn tư duy, kiến tạo tương lai</p>
        <img src={hero} alt="" className={styles.hero} />
      </div>
      <div className={styles.side}>
        <div className={styles.panel}>
          <Brand />
          <h1 className={styles.title}>{title}</h1>
          <p className={styles.lead}>{lead}</p>
          {children}
          {footer && <p className={styles.switch}>{footer}</p>}
          <a href={LANDING_URL} className={styles.landing}>
            Về trang giới thiệu
          </a>
        </div>
      </div>
    </main>
  );
}
