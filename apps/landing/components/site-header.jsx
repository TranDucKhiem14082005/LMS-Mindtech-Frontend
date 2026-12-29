'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { APP_URL } from '../lib/config.js';
import { TRIAL_HREF } from '../lib/content.js';
import { Picture } from './picture.jsx';
import styles from './site.module.css';

const NAV = [
  ['/', 'Trang chủ'],
  ['/gioi-thieu', 'Giới thiệu'],
  ['/khoa-hoc', 'Khóa học'],
  ['/lo-trinh', 'Lộ trình'],
  ['/hoat-dong', 'Hoạt động'],
  ['/lien-he', 'Liên hệ'],
];

export function SiteHeader() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  useEffect(() => setIsOpen(false), [pathname]);
  const isCurrent = (href) => (href === '/' ? pathname === '/' : pathname.startsWith(href));

  return (
    <header className={styles.header} onKeyDown={(event) => event.key === 'Escape' && setIsOpen(false)}>
      <a href="#main" className={styles.skip}>
        Tới nội dung chính
      </a>
      <div className={styles.headerInner}>
        <Link href="/" className={styles.logo}>
          <Picture name="logo" alt="MindTech - Trang chủ" eager />
        </Link>
        <button type="button" className={styles.toggle} aria-expanded={isOpen} aria-controls="menu" onClick={() => setIsOpen((open) => !open)}>
          {isOpen ? <X size={24} aria-hidden="true" /> : <Menu size={24} aria-hidden="true" />}
          <span className="sr-only">Menu</span>
        </button>
        <div id="menu" className={`${styles.menu} ${isOpen ? styles.open : ''}`}>
          <nav aria-label="Menu chính" className={styles.nav}>
            {NAV.map(([href, label]) => (
              <Link key={href} href={href} className={styles.navLink} aria-current={isCurrent(href) ? 'page' : undefined}>
                {label}
              </Link>
            ))}
          </nav>
          <div className={styles.headerActions}>
            <a href={APP_URL} className={styles.login}>
              Đăng nhập
            </a>
            <Link href={TRIAL_HREF} className={styles.trial} onClick={() => setIsOpen(false)}>
              Đăng ký học thử
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
