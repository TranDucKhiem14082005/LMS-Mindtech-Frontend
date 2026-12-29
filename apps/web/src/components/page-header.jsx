import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import styles from './page-header.module.css';

export function PageHeader({ title, documentTitle = title, backTo, backLabel, meta, children }) {
  useEffect(() => {
    document.title = `${documentTitle} | MindTech LMS`;
  }, [documentTitle]);

  return (
    <header className={styles.header}>
      {backTo && (
        <Link to={backTo} className={styles.back}>
          <ChevronLeft size={20} aria-hidden="true" />
          {backLabel}
        </Link>
      )}
      <div className={styles.row}>
        <div className={styles.titleBlock}>
          <h1 className={styles.title}>{title}</h1>
          {meta && <div className={styles.meta}>{meta}</div>}
        </div>
        {children && <div className={styles.actions}>{children}</div>}
      </div>
    </header>
  );
}
