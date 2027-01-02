'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { isCurrentPage } from '../lib/links.js';
import { DisplaySwitch } from './display-switch.jsx';
import { useText } from './language.jsx';
import { Picture } from './picture.jsx';
import { SiteLink } from './site-link.jsx';
import styles from './site.module.css';

// Nút đầu tiên trong danh sách là nút nổi bật, đứng ngoài cùng bên phải.
function Actions({ buttons, className, onNavigate }) {
  if (buttons.length === 0) return null;
  const [main, ...others] = buttons;
  return (
    <div className={`${styles.headerActions} ${className}`}>
      {others.map(({ label, link }, index) => <SiteLink key={index} link={link} className={styles.login} onClick={onNavigate}>{label}</SiteLink>)}
      <SiteLink link={main.link} className={styles.trial} onClick={onNavigate}>{main.label}</SiteLink>
    </div>
  );
}

export function SiteHeader({ logo, siteName, menu, buttons }) {
  const t = useText();
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const toggleRef = useRef(null);
  const close = () => setIsOpen(false);
  useEffect(close, [pathname]);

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
        {t('Tới nội dung chính')}
      </a>
      {isOpen && <div className={styles.backdrop} onClick={close} aria-hidden="true" />}
      <div className={styles.headerInner}>
        <Link href="/" className={styles.logo} onClick={close}>
          <Picture name={logo} alt={t('{siteName} - Trang chủ', { siteName })} eager />
        </Link>
        <button
          ref={toggleRef}
          type="button"
          className={`${styles.toggle} ${menu.length > 0 ? '' : styles.onlyButtons}`}
          aria-expanded={isOpen}
          aria-controls="menu"
          onClick={() => setIsOpen((open) => !open)}
        >
          {isOpen ? <X size={24} aria-hidden="true" /> : <Menu size={24} aria-hidden="true" />}
          <span className="sr-only">{t('Menu')}</span>
        </button>
        <div id="menu" className={`${styles.menu} ${isOpen ? styles.open : ''}`}>
          {menu.length > 0 && (
            <nav aria-label={t('Menu chính')} className={styles.nav}>
              {menu.map(({ label, link }, index) => (
                <SiteLink key={index} link={link} className={styles.navLink} aria-current={isCurrentPage(link, pathname) ? 'page' : undefined} onClick={close}>{label}</SiteLink>
              ))}
            </nav>
          )}
          <Actions buttons={buttons} className={styles.menuActions} onNavigate={close} />
        </div>
        <DisplaySwitch className={styles.display} />
        <Actions buttons={buttons} className={styles.barActions} onNavigate={close} />
      </div>
    </header>
  );
}
