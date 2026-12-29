import styles from './site.module.css';

export function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <div className={styles.footerInner}>
        <p className={styles.wordmark}>MindTech</p>
        <p>Trung tâm Giáo dục Công nghệ MindTech</p>
      </div>
    </footer>
  );
}
