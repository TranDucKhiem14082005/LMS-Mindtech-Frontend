import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../features/auth/hooks/auth-provider.jsx';
import { cx } from '../utils/class-names.js';
import { AppMain, SkipLink } from './app-main.jsx';
import { Avatar } from './avatar.jsx';
import { Brand } from './brand.jsx';
import { LogoutButton } from './logout-button.jsx';
import styles from './topbar-layout.module.css';

export function TopbarLayout({ nav, wide = false }) {
  const { user } = useAuth();
  return (
    <>
      <SkipLink />
      <header className={styles.header}>
        <div className={cx(styles.inner, wide && styles.wide)}>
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
          <div className={styles.user}>
            <Avatar user={user} />
            <span className={styles.name}>{user.fullName}</span>
            <LogoutButton />
          </div>
        </div>
      </header>
      <AppMain wide={wide} />
    </>
  );
}
