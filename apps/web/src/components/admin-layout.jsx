import { BookOpen, ClipboardList, History, LayoutDashboard, PhoneCall, Users } from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import { AccountBar } from '../features/account/components/account-bar.jsx';
import { cx } from '../utils/class-names.js';
import { AppMain, SkipLink } from './app-main.jsx';
import { Brand } from './brand.jsx';
import styles from './admin-layout.module.css';

const NAV = [
  { to: '/admin', label: 'Tổng quan', icon: LayoutDashboard, end: true },
  { to: '/admin/users', label: 'Tài khoản', icon: Users },
  { to: '/admin/courses', label: 'Khóa học', icon: BookOpen },
  { to: '/admin/enrollments', label: 'Đăng ký', icon: ClipboardList },
  { to: '/admin/consultations', label: 'Học thử', icon: PhoneCall },
  { to: '/admin/audit-logs', label: 'Nhật ký', icon: History },
];

export function AdminLayout() {
  return (
    <div className={styles.layout} data-area="admin">
      <SkipLink />
      <header className={styles.sidebar}>
        <Link to="/admin" className={styles.home}>
          <Brand compact />
        </Link>
        <nav aria-label="Menu quản trị" className={styles.nav}>
          {NAV.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className={({ isActive }) => cx(styles.link, isActive && styles.active)}>
              <Icon size={24} aria-hidden="true" />
              {label}
            </NavLink>
          ))}
        </nav>
        <AccountBar sidebar />
      </header>
      <AppMain wide />
    </div>
  );
}
