'use client';

import styles from '../components/page.module.css';

export default function ErrorPage({ reset }) {
  return (
    <section className={styles.band}>
      <div className={styles.inner}>
        <h1 className={styles.pageTitle}>Trang gặp sự cố</h1>
        <p className={styles.lead}>Vui lòng thử lại sau ít phút.</p>
        <div className={styles.actions}>
          <button type="button" className={styles.button} onClick={reset}>
            Thử lại
          </button>
        </div>
      </div>
    </section>
  );
}
