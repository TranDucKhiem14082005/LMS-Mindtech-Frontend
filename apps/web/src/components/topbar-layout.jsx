import { Link, NavLink, useLocation } from 'react-router-dom';
import { AccountBar } from '../features/account/components/account-bar.jsx';
import { cx } from '../utils/class-names.js';
import { AppMain, SkipLink } from './app-main.jsx';
import { Brand } from './brand.jsx';
import { ScrollStrip } from './scroll-strip.jsx';
import styles from './topbar-layout.module.css';

export function TopbarLayout({ nav, wide = false }) {
  const { pathname } = useLocation();
  return (
    <>
      <SkipLink />
      <header className={styles.header}>
        <div className={styles.inner}>
          <Link to={nav[0].to} className={styles.home}>
            <Brand />
          </Link>
          <ScrollStrip current={pathname} aria-label="Menu chính" className={styles.navStrip} trackClassName={styles.nav}>
            {nav.map(({ to, label, end }) => (
              <NavLink key={to} to={to} end={end} className={({ isActive }) => cx(styles.link, isActive && styles.active)}>
                {label}
              </NavLink>
            ))}
          </ScrollStrip>
          <AccountBar />
        </div>
      </header>
      <AppMain wide={wide} />
    </>
  );
}
