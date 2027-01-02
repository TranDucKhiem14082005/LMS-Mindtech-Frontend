'use client';

import { useText } from '../components/language.jsx';
import styles from '../components/page.module.css';

export default function ErrorPage({ reset }) {
  const t = useText();
  return (
    <section className={styles.band}>
      <div className={styles.inner}>
        <h1 className={styles.pageTitle}>{t('Trang gặp sự cố')}</h1>
        <p className={styles.lead}>{t('Vui lòng thử lại sau ít phút.')}</p>
        <div className={styles.actions}>
          <button type="button" className={styles.button} onClick={reset}>
            {t('Thử lại')}
          </button>
        </div>
      </div>
    </section>
  );
}
