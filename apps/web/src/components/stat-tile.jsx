import { Link } from 'react-router-dom';
import { cx } from '../utils/class-names.js';
import styles from './stat-tile.module.css';

export function StatGrid({ children }) {
  return <ul className={styles.grid}>{children}</ul>;
}

export function StatTile({ icon: Icon, label, value, to }) {
  const content = (
    <>
      <span className={styles.circle}>
        <Icon size={24} aria-hidden="true" />
      </span>
      <span className={styles.text}>
        <span className={styles.label}>{label}</span>
        <span className={styles.value}>{value}</span>
      </span>
    </>
  );
  return (
    <li className={styles.item}>
      {to ? (
        <Link to={to} className={cx(styles.tile, styles.link)}>
          {content}
        </Link>
      ) : (
        <div className={styles.tile}>{content}</div>
      )}
    </li>
  );
}
