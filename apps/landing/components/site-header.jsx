'use client';

import { useEffect, useRef, useState } from 'react';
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

function Actions({ className, onNavigate }) {
  return (
    <div className={`${styles.headerActions} ${className}`}>
      <a href={APP_URL} className={styles.login}>
        Đăng nhập
      </a>
      <Link href={TRIAL_HREF} className={styles.trial} onClick={onNavigate}>
        Đăng ký học thử
      </Link>
    </div>
  );
}

export function SiteHeader({ logo }) {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const toggleRef = useRef(null);
  const close = () => setIsOpen(false);
  useEffect(close, [pathname]);
  const isCurrent = (href) => (href === '/' ? pathname === '/' : pathname.startsWith(href));

  const closeOnEscape = (event) => {
    if (event.key !== 'Escape' || !isOpen) return;
    close();
    toggleRef.current.focus();
  };
  const closeOnLeave = (event) => {
    if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) close();
  };

  return (
    <header className={styles.header} onKeyDown={closeOnEscape} onBlur={closeOnLeave}>
      <a href="#main" className={styles.skip}>
        Tới nội dung chính
      </a>
      {isOpen && <div className={styles.backdrop} onClick={close} aria-hidden="true" />}
      <div className={styles.headerInner}>
        <Link href="/" className={styles.logo} onClick={close}>
          <Picture name={logo} alt="MindTech - Trang chủ" eager />
        </Link>
        <button
          ref={toggleRef}
          type="button"
          className={styles.toggle}
          aria-expanded={isOpen}
          aria-controls="menu"
          onClick={() => setIsOpen((open) => !open)}
        >
          {isOpen ? <X size={24} aria-hidden="true" /> : <Menu size={24} aria-hidden="true" />}
          <span className="sr-only">Menu</span>
        </button>
        <div id="menu" className={`${styles.menu} ${isOpen ? styles.open : ''}`}>
          <nav aria-label="Menu chính" className={styles.nav}>
            {NAV.map(([href, label]) => (
              <Link key={href} href={href} className={styles.navLink} aria-current={isCurrent(href) ? 'page' : undefined} onClick={close}>
                {label}
              </Link>
            ))}
          </nav>
          <Actions className={styles.menuActions} onNavigate={close} />
        </div>
        <Actions className={styles.barActions} onNavigate={close} />
      </div>
    </header>
  );
}
