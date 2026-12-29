import { useEffect, useRef, useState } from 'react';
import { useDebouncedValue } from '../hooks/use-debounced-value.js';
import { SelectField, TextField } from './fields.jsx';
import styles from './filter-bar.module.css';

export function SearchField({ label, value, onChange, placeholder }) {
  const [text, setText] = useState(value);
  const debounced = useDebouncedValue(text);
  const lastSent = useRef(value);

  useEffect(() => {
    if (value !== lastSent.current) {
      lastSent.current = value;
      setText(value);
    }
  }, [value]);

  useEffect(() => {
    const next = debounced.trim();
    if (next !== lastSent.current) {
      lastSent.current = next;
      onChange(next);
    }
  }, [debounced, onChange]);

  return (
    <TextField type="search" label={label} value={text} placeholder={placeholder} maxLength={100} onChange={(event) => setText(event.target.value)} />
  );
}

export function FilterBar({ label, children }) {
  return (
    <div role="search" aria-label={label} className={styles.bar}>
      {children}
    </div>
  );
}

export function FilterSelect({ allLabel, options, onChange, ...rest }) {
  return (
    <SelectField
      options={allLabel ? [['', allLabel], ...options] : options}
      onChange={(event) => onChange(event.target.value)}
      {...rest}
    />
  );
}
