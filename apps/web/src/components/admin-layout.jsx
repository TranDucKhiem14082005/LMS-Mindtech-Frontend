import { BookOpen, ClipboardList, Globe, History, LayoutDashboard, LockOpen, PencilLine, PhoneCall, School, Users } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { AccountBar } from '../features/account/components/account-bar.jsx';
import { t } from '../i18n/i18n.js';
import { cx } from '../utils/class-names.js';
import { AppMain, SkipLink } from './app-main.jsx';
import { Brand } from './brand.jsx';
import { ScrollStrip } from './scroll-strip.jsx';
import styles from './admin-layout.module.css';

const NAV_GROUPS = [
  {
    id: 'monitor',
    title: t('Theo dõi'),
    items: [
      { to: '/admin', label: t('Tổng quan'), icon: LayoutDashboard, end: true },
      { to: '/admin/audit-logs', label: t('Nhật ký'), icon: History },
    ],
  },
  {
    id: 'training',
    title: t('Đào tạo'),
    items: [
      { to: '/admin/courses', label: t('Khóa học'), icon: BookOpen },
      { to: '/admin/classes', label: t('Lớp học'), icon: School },
      { to: '/admin/lessons', label: t('Bài học'), icon: LockOpen },
      { to: '/admin/grading', label: t('Chấm bài'), icon: PencilLine },
    ],
  },
  {
    id: 'people',
    title: t('Người dùng'),
    items: [
      { to: '/admin/users', label: t('Tài khoản'), icon: Users },
      { to: '/admin/enrollments', label: t('Đăng ký'), icon: ClipboardList },
      { to: '/admin/consultations', label: t('Học thử'), icon: PhoneCall },
    ],
  },
  {
    id: 'website',
    title: t('Website'),
    items: [{ to: '/admin/site', label: t('Trang giới thiệu'), icon: Globe }],
  },
];

const isCurrent = (pathname, { to, end }) => pathname === to || (!end && pathname.startsWith(`${to}/`));

function AdminNav() {
  const { pathname } = useLocation();
  return (
    <ScrollStrip current={pathname} aria-label={t('Menu quản trị')} className={styles.navStrip} trackClassName={styles.nav}>
      {NAV_GROUPS.map(({ id, title, items }) => (
        <div key={id} role="group" aria-labelledby={`nav-${id}`} className={styles.group}>
          <p id={`nav-${id}`} className={styles.groupTitle}>
            {title}
          </p>
          <div className={styles.groupItems}>
            {items.map((item) => {
              const isActive = isCurrent(pathname, item);
              return (
                <Link key={item.to} to={item.to} aria-current={isActive ? 'page' : undefined} className={cx(styles.link, isActive && styles.active)}>
                  <item.icon size={24} aria-hidden="true" />
                  {item.label}
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </ScrollStrip>
  );
}

export function AdminLayout() {
  return (
    <div className={styles.layout} data-area="admin">
      <SkipLink />
      <header className={styles.sidebar}>
        <Link to="/admin" className={styles.home}>
          <Brand compact isMarkOnPhone />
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
