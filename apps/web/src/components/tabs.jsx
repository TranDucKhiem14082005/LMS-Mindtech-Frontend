import { Link } from 'react-router-dom';
import { cx } from '../utils/class-names.js';
import styles from './tabs.module.css';

export function TabNav({ label, tabs, current }) {
  return (
    <nav aria-label={label} className={styles.tabs}>
      {tabs.map(({ id, text }) => (
        <Link key={id} to={`?tab=${id}`} className={cx(styles.tab, id === current && styles.active)} aria-current={id === current ? 'page' : undefined}>
          {text}
        </Link>
      ))}
    </nav>
  );
}
