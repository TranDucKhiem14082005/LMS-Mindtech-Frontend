import { useId } from 'react';
import styles from './choice-cards.module.css';

export function ChoiceCards({ legend, options, value, onChange }) {
  const name = useId();
  return (
    <fieldset>
      <legend className={styles.legend}>{legend}</legend>
      <div className={styles.list}>
        {options.map(({ value: option, label, icon: Icon, className }) => (
          <label key={option} className={styles.card}>
            <input type="radio" name={name} checked={value === option} onChange={() => onChange(option)} />
            <Icon size={24} aria-hidden="true" />
            <span className={className}>{label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
