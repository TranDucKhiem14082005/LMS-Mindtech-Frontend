import { Link, useLocation } from 'react-router-dom';
import { AccountBar } from '../features/account/components/account-bar.jsx';
import { t } from '../i18n/i18n.js';
import { cx } from '../utils/class-names.js';
import { AppMain, SkipLink } from './app-main.jsx';
import { Brand } from './brand.jsx';
import { ScrollStrip } from './scroll-strip.jsx';
import styles from './topbar-layout.module.css';

const isUnder = (pathname, to) => pathname === to || pathname.startsWith(`${to}/`);

// also: trang thuộc mục này dù đường dẫn nằm dưới mục khác.
function currentItem(nav, pathname) {
  return nav.find(({ also }) => also?.test(pathname)) ?? nav.find(({ to, end }) => (end ? pathname === to : isUnder(pathname, to)));
}

export function TopbarLayout({ nav, wide = false }) {
  const { pathname } = useLocation();
  const current = currentItem(nav, pathname);
  return (
    <>
      <SkipLink />
      <header className={styles.header}>
        <div className={styles.inner}>
          <Link to={nav[0].to} className={styles.home}>
            <Brand isMarkOnPhone />
          </Link>
          <ScrollStrip current={pathname} aria-label={t('Menu chính')} className={styles.navStrip} trackClassName={styles.nav}>
            {nav.map((item) => (
              <Link key={item.to} to={item.to} aria-current={item === current ? 'page' : undefined} className={cx(styles.link, item === current && styles.active)}>
                {item.label}
              </Link>
            ))}
          </ScrollStrip>
          <AccountBar />
        </div>
      </header>
      <AppMain wide={wide} />
    </>
  );
}
