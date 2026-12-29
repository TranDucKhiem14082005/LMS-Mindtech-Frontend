import { CircleAlert, CircleCheck, Info, TriangleAlert } from 'lucide-react';
import { cx } from '../utils/class-names.js';
import styles from './alert.module.css';

const ICONS = { error: CircleAlert, success: CircleCheck, warning: TriangleAlert, info: Info };

export function Alert({ tone = 'info', children, className }) {
  if (!children) return null;
  const Icon = ICONS[tone];
  return (
    <div className={cx(styles.alert, styles[tone], className)} role={tone === 'error' ? 'alert' : undefined}>
      <Icon size={22} aria-hidden="true" />
      <div>{children}</div>
    </div>
  );
}
