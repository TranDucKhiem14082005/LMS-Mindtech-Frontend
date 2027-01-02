'use client';

import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Moon, Sun } from 'lucide-react';
import { LANGUAGE_COOKIE, PENDING_COOKIE, readCookie, THEME_COOKIE, writeCookie } from '@mindtech/design-tokens/display.js';
import styles from '@mindtech/design-tokens/display-switch.module.css';
import { useLanguage, useText } from './language.jsx';

const LANGUAGES = [
  ['vi', 'VI', 'Tiếng Việt'],
  ['en', 'EN', 'English'],
];

// App đọc cookie này để lưu lựa chọn vào tài khoản sau khi đăng nhập.
function markPending(field) {
  const fields = (readCookie(PENDING_COOKIE) ?? '').split('.').filter(Boolean);
  writeCookie(PENDING_COOKIE, [...new Set([...fields, field])].join('.'));
}

export function DisplaySwitch({ className = '' }) {
  const language = useLanguage();
  const t = useText();
  const router = useRouter();
  const [isBusy, startTransition] = useTransition();
  const themeLabel = t('Đổi giao diện sáng hoặc tối');

  const toggleTheme = () => {
    const root = document.documentElement;
    const theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = theme;
    writeCookie(THEME_COOKIE, theme);
    markPending('theme');
  };
  const changeLanguage = (next) => {
    if (next === language) return;
    writeCookie(LANGUAGE_COOKIE, next);
    markPending('language');
    startTransition(() => router.refresh());
  };

  return (
    <div className={`${styles.switch} ${className}`}>
      <div role="group" aria-label={t('Ngôn ngữ')} className={styles.languages}>
        {LANGUAGES.map(([value, short, name]) => (
          <button key={value} type="button" lang={value} className={styles.language} aria-label={name} title={name} aria-pressed={value === language} disabled={isBusy} onClick={() => changeLanguage(value)}>{short}</button>
        ))}
      </div>
      <button type="button" className={styles.theme} aria-label={themeLabel} title={themeLabel} onClick={toggleTheme}>
        <Sun size={20} aria-hidden="true" className={styles.sun} />
        <Moon size={20} aria-hidden="true" className={styles.moon} />
      </button>
    </div>
  );
}
