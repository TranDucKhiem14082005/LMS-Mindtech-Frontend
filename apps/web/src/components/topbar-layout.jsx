import { Link, NavLink } from 'react-router-dom';
import { AccountBar } from '../features/account/components/account-bar.jsx';
import { cx } from '../utils/class-names.js';
import { AppMain, SkipLink } from './app-main.jsx';
import { Brand } from './brand.jsx';
import styles from './topbar-layout.module.css';

export function TopbarLayout({ nav, wide = false }) {
  return (
    <>
      <SkipLink />
      <header className={styles.header}>
        <div className={styles.inner}>
          <Link to={nav[0].to} className={styles.home}>
            <Brand />
          </Link>
          <nav aria-label="Menu chính" className={styles.nav}>
            {nav.map(({ to, label, end }) => (
              <NavLink key={to} to={to} end={end} className={({ isActive }) => cx(styles.link, isActive && styles.active)}>
                {label}
              </NavLink>
            ))}
          </nav>
          <AccountBar />
        </div>
      </header>
      <AppMain wide={wide} />
    </>
  );
}
