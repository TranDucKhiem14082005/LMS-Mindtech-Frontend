import { useEffect, useRef } from 'react';
import { cx } from '../utils/class-names.js';
import styles from './form.module.css';

export function Form({ onSubmit, errors, narrow = false, children, ...rest }) {
  const ref = useRef(null);

  useEffect(() => {
    if (errors && Object.keys(errors).length > 0) ref.current?.querySelector('[aria-invalid="true"]')?.focus();
  }, [errors]);

  return (
    <form
      ref={ref}
      noValidate
      className={cx(styles.form, narrow && styles.narrow)}
      onSubmit={(event) => {
        event.preventDefault();
        event.stopPropagation();
        onSubmit();
      }}
      {...rest}
    >
      {children}
    </form>
  );
}

