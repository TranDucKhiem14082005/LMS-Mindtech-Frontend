import { cx } from '../utils/class-names.js';
import styles from './badge.module.css';

export function Badge({ tone = 'neutral', icon: Icon, children }) {
  return (
    <span className={cx(styles.badge, styles[tone])}>
      {Icon && <Icon size={16} aria-hidden="true" />}
      {children}
    </span>
  );
}

export function StatusBadge({ map, value }) {
  const item = map[value] ?? { label: value, tone: 'neutral' };
  return <Badge tone={item.tone}>{item.label}</Badge>;
}
