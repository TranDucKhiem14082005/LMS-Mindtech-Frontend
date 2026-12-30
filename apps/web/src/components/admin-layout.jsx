import { useEffect, useRef } from 'react';
import { BookOpen, ClipboardList, Globe, History, LayoutDashboard, PhoneCall, Users } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { AccountBar } from '../features/account/components/account-bar.jsx';
import { cx } from '../utils/class-names.js';
import { AppMain, SkipLink } from './app-main.jsx';
import { Brand } from './brand.jsx';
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
  const ref = useRef(null);
  const { pathname } = useLocation();

  // Menu cuộn ngang trên điện thoại, cuộn dọc khi thiếu chiều cao, nên đưa mục đang mở vào giữa.
  useEffect(() => {
    const center = () => {
      const nav = ref.current;
      const current = nav.querySelector('[aria-current="page"]');
      if (!current) return;
      nav.scrollLeft = current.offsetLeft - (nav.clientWidth - current.offsetWidth) / 2;
      nav.scrollTop = current.offsetTop - (nav.clientHeight - current.offsetHeight) / 2;
    };
    center();
    window.addEventListener('resize', center);
    return () => window.removeEventListener('resize', center);
  }, [pathname]);

  return (
    <nav ref={ref} aria-label="Menu quản trị" className={styles.nav}>
      {NAV.map((item) => {
        const isActive = isCurrent(pathname, item);
        return (
          <Link key={item.to} to={item.to} aria-current={isActive ? 'page' : undefined} className={cx(styles.link, isActive && styles.active)}>
            <item.icon size={24} aria-hidden="true" />
            {item.label}
          </Link>
        );
      })}
    </nav>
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
