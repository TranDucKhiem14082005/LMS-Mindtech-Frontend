import { Suspense, useEffect, useRef } from 'react';
import { Outlet, ScrollRestoration, useLocation } from 'react-router-dom';
import { t } from '../i18n/i18n.js';
import { cx } from '../utils/class-names.js';
import { Loading } from './states.jsx';
import styles from './app-main.module.css';

export function SkipLink() {
  return (
    <a href="#main" className={styles.skip} onClick={(event) => {
      event.preventDefault();
      document.getElementById('main').focus();
    }}>
      {t('Tới nội dung chính')}
    </a>
  );
}

export function AppMain({ wide = false }) {
  const ref = useRef(null);
  const { pathname } = useLocation();
  const previousPath = useRef(pathname);

  useEffect(() => {
    if (previousPath.current === pathname) return;
    previousPath.current = pathname;
    ref.current?.focus({ preventScroll: true });
  }, [pathname]);

  return (
    <main id="main" ref={ref} tabIndex={-1} className={cx(styles.main, wide && styles.wide)}>
      <Suspense fallback={<Loading />}>
        <Outlet />
      </Suspense>
      <ScrollRestoration />
    </main>
  );
}
