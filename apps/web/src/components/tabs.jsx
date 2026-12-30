import { Link } from 'react-router-dom';
import { cx } from '../utils/class-names.js';
import { ScrollStrip } from './scroll-strip.jsx';
import styles from './tabs.module.css';

export function TabNav({ label, tabs, current }) {
  return (
    <ScrollStrip current={current} aria-label={label} className={styles.strip} trackClassName={styles.tabs}>
      {tabs.map(({ id, text, count }) => (
        <Link key={id} to={`?tab=${id}`} className={cx(styles.tab, id === current && styles.active)} aria-current={id === current ? 'page' : undefined}>
          {text}
          {count !== undefined && <span className={styles.count}>{count}</span>}
        </Link>
      ))}
    </ScrollStrip>
  );
}
