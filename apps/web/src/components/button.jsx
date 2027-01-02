import { forwardRef } from 'react';
import { Link } from 'react-router-dom';
import { LoaderCircle } from 'lucide-react';
import { cx } from '../utils/class-names.js';
import styles from './button.module.css';

const classes = ({ variant, size, block, className }) =>
  cx(styles.button, styles[variant], size && styles[size], block && styles.block, className);

export const Button = forwardRef(function Button(
  { variant = 'secondary', size, block, loading = false, disabled, icon: Icon, children, className, type = 'button', ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      className={classes({ variant, size, block, className })}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading ? <LoaderCircle className={styles.spin} size={20} aria-hidden="true" /> : Icon && <Icon size={20} aria-hidden="true" />}
      {children}
    </button>
  );
});

export const ButtonLink = forwardRef(function ButtonLink({ variant = 'secondary', size, block, icon: Icon, children, className, ...rest }, ref) {
  return (
    <Link ref={ref} className={classes({ variant, size, block, className })} {...rest}>
      {Icon && <Icon size={20} aria-hidden="true" />}
      {children}
    </Link>
  );
});

// Liên kết ngoài app: mở tệp hoặc tải về.
export function ButtonAnchor({ variant = 'secondary', size, icon: Icon, children, className, ...rest }) {
  return (
    <a className={classes({ variant, size, className })} {...rest}>
      {Icon && <Icon size={20} aria-hidden="true" />}
      {children}
    </a>
  );
}

export const IconButton = forwardRef(function IconButton({ icon: Icon, label, className, type = 'button', ...rest }, ref) {
  return (
    <button ref={ref} type={type} className={cx(styles.iconButton, className)} aria-label={label} title={label} {...rest}>
      <Icon size={20} aria-hidden="true" />
    </button>
  );
});
