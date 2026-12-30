import { BookOpen, ClipboardList, Globe, History, LayoutDashboard, PhoneCall, Users } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { AccountBar } from '../features/account/components/account-bar.jsx';
import { cx } from '../utils/class-names.js';
import { AppMain, SkipLink } from './app-main.jsx';
import { Brand } from './brand.jsx';
import { ScrollStrip } from './scroll-strip.jsx';
import styles from './admin-layout.module.css';

const NAV = [
  { to: '/admin', label: 'Tổng quan', icon: LayoutDashboard, end: true },
  { to: '/admin/users', label: 'Tài khoản', icon: Users },
  { to: '/admin/courses', label: 'Khóa học', icon: BookOpen, also: '/admin/lessons/' },
  { to: '/admin/enrollments', label: 'Đăng ký', icon: ClipboardList },
  { to: '/admin/consultations', label: 'Học thử', icon: PhoneCall },
  { to: '/admin/site', label: 'Trang giới thiệu', icon: Globe },
  { to: '/admin/audit-logs', label: 'Nhật ký', icon: History },
];

const isCurrent = (pathname, { to, end, also }) => pathname === to || (!end && pathname.startsWith(`${to}/`)) || Boolean(also && pathname.startsWith(also));

function AdminNav() {
  const { pathname } = useLocation();
  return (
    <ScrollStrip current={pathname} aria-label="Menu quản trị" className={styles.navStrip} trackClassName={styles.nav}>
      {NAV.map((item) => {
        const isActive = isCurrent(pathname, item);
        return (
          <Link key={item.to} to={item.to} aria-current={isActive ? 'page' : undefined} className={cx(styles.link, isActive && styles.active)}>
            <item.icon size={24} aria-hidden="true" />
            {item.label}
          </Link>
        );
      })}
    </ScrollStrip>
  );
}

export function AdminLayout() {
  return (
    <div className={styles.layout} data-area="admin">
      <SkipLink />
      <header className={styles.sidebar}>
        <Link to="/admin" className={styles.home}>
          <Brand compact />
        </Link>
        <AdminNav />
        <div className={styles.account}>
          <AccountBar sidebar />
        </div>
      </header>
      <AppMain wide />
    </div>
  );
}
