import { Link, useSearchParams } from 'react-router-dom';
import { cx } from '../utils/class-names.js';
import styles from './quick-views.module.css';

// views: { id, text, count, params } với params là các bộ lọc được ghi vào URL; giá trị rỗng là bỏ lọc.
export function QuickViews({ label, views, current, prefix = '' }) {
  const [searchParams] = useSearchParams();
  const searchOf = (params) => {
    const next = new URLSearchParams(searchParams);
    next.delete(`${prefix}page`);
    for (const [key, value] of Object.entries(params)) {
      if (value) next.set(prefix + key, value);
      else next.delete(prefix + key);
    }
    return next.toString();
  };
  return (
    <nav aria-label={label}>
      <ul className={styles.views}>
        {views.map(({ id, text, count, params }) => (
          <li key={id}>
            <Link to={{ search: searchOf(params) }} preventScrollReset className={cx(styles.view, id === current && styles.active)} aria-current={id === current ? 'page' : undefined}>
              {text}
              {count > 0 && <span className={styles.count}>{count}</span>}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
