import Link from 'next/link';
import { APP_URL } from '../lib/config.js';
import styles from './site.module.css';

export function SiteHeader() {
  return (
    <header className={styles.header}>
      <div className={styles.headerInner}>
        <Link href="/" className={styles.wordmark}>
          MindTech
        </Link>
        <nav aria-label="Menu chính" className={styles.nav}>
          <Link href="/khoa-hoc" className={styles.navLink}>
            Khóa học
          </Link>
          <a href={APP_URL} className={styles.login}>
            Đăng nhập
          </a>
        </nav>
      </div>
    </header>
  );
}
