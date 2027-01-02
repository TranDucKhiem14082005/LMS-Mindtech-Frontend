import styles from '@mindtech/design-tokens/display-switch.module.css';
import { Moon, Sun } from 'lucide-react';
import { language, t } from '../../../i18n/i18n.js';
import { cx } from '../../../utils/class-names.js';
import { useDisplay } from '../hooks/use-display.js';

// Tên ngôn ngữ luôn viết bằng chính ngôn ngữ đó.
const LANGUAGES = [
  ['vi', 'VI', 'Tiếng Việt'],
  ['en', 'EN', 'English'],
];

export function DisplaySwitch({ className, isNarrow = false }) {
  const { toggleTheme, changeLanguage, isBusy } = useDisplay();
  const themeLabel = t('Đổi giao diện sáng hoặc tối');
  return (
    <div className={cx(styles.switch, isNarrow && styles.narrow, className)}>
      <div role="group" aria-label={t('Ngôn ngữ')} className={styles.languages}>
        {LANGUAGES.map(([value, short, name]) => (
          <button key={value} type="button" lang={value} className={styles.language} aria-label={name} title={name} aria-pressed={value === language} disabled={isBusy} onClick={() => changeLanguage(value)}>
            {short}
          </button>
        ))}
      </div>
      <button type="button" className={styles.theme} aria-label={themeLabel} title={themeLabel} onClick={toggleTheme}>
        <Sun size={20} aria-hidden="true" className={styles.sun} />
        <Moon size={20} aria-hidden="true" className={styles.moon} />
      </button>
    </div>
  );
}
