import { forwardRef, useId } from 'react';
import { CircleAlert } from 'lucide-react';
import { t } from '../i18n/i18n.js';
import { cx } from '../utils/class-names.js';
import styles from './fields.module.css';

export function FieldError({ id, children }) {
  if (!children) return null;
  return (
    <p id={id} className={styles.error}>
      <CircleAlert size={18} aria-hidden="true" />
      <span>{children}</span>
    </p>
  );
}

function Field({ id, label, hint, error, required, className, children }) {
  return (
    <div className={cx(styles.field, className)}>
      <label htmlFor={id} className={styles.label}>
        {label}
        {required && <span className={styles.required}> {t('(bắt buộc)')}</span>}
      </label>
      {hint && (
        <p id={`${id}-hint`} className={styles.hint}>
          {hint}
        </p>
      )}
      {children}
      <FieldError id={`${id}-error`}>{error}</FieldError>
    </div>
  );
}

const describedBy = (id, hint, error) => cx(hint && `${id}-hint`, error && `${id}-error`) || undefined;

function createField(Tag, tagClass) {
  return forwardRef(function FieldControl({ label, hint, error, required, className, options, children, ...rest }, ref) {
    const id = useId();
    return (
      <Field id={id} label={label} hint={hint} error={error} required={required} className={className}>
        <Tag
          ref={ref}
          id={id}
          className={cx(styles.control, tagClass)}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(id, hint, error)}
          aria-required={required || undefined}
          autoComplete="off"
          {...rest}
        >
          {options
            ? options.map(([value, text]) => (
                <option key={value} value={value}>
                  {text}
                </option>
              ))
            : children}
        </Tag>
      </Field>
    );
  });
}

export const TextField = createField('input');
export const TextareaField = createField('textarea', styles.textarea);
export const SelectField = createField('select', styles.select);

export function CheckboxField({ label, hint, ...rest }) {
  const id = useId();
  return (
    <div className={styles.checkboxField}>
      <label htmlFor={id} className={styles.checkboxLabel}>
        <input id={id} type="checkbox" className={styles.checkbox} aria-describedby={hint ? `${id}-hint` : undefined} {...rest} />
        <span>{label}</span>
      </label>
      {hint && (
        <p id={`${id}-hint`} className={cx(styles.hint, styles.checkboxHint)}>
          {hint}
        </p>
      )}
    </div>
  );
}
