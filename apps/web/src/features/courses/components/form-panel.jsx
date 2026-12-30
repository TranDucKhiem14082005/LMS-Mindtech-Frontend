import { useId } from 'react';
import { cx } from '../../../utils/class-names.js';
import styles from './form-panel.module.css';

export function FormPanel({ title, description, children }) {
  const id = useId();
  return (
    <section className={styles.panel} aria-labelledby={id}>
      <div>
        <h2 id={id} className={styles.title}>
          {title}
        </h2>
        {description && <p className={styles.description}>{description}</p>}
      </div>
      {children}
    </section>
  );
}

export function FieldRow({ children }) {
  return <div className={styles.fields}>{children}</div>;
}

export function SaveBar({ isSticky, note, children }) {
  return (
    <div className={cx(styles.saveBar, isSticky && styles.sticky)} data-sticky-bar={isSticky || undefined}>
      <p className={styles.note} role="status">
        {note}
      </p>
      {children}
    </div>
  );
}
