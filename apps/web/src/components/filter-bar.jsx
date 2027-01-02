import { Children, useEffect, useId, useRef, useState } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import { useDebouncedValue } from '../hooks/use-debounced-value.js';
import { t } from '../i18n/i18n.js';
import { cx } from '../utils/class-names.js';
import { Button } from './button.jsx';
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

// Ô đầu tiên (tìm kiếm) luôn hiện; trên điện thoại các bộ lọc còn lại thu gọn sau nút "Bộ lọc".
export function FilterBar({ label, children }) {
  const id = useId();
  const [isExpanded, setIsExpanded] = useState(false);
  const [first, ...others] = Children.toArray(children);
  const activeCount = others.filter(({ props }) => props?.allLabel && props.value).length;
  return (
    <div role="search" aria-label={label} className={styles.bar}>
      {first}
      {others.length > 0 && (
        <>
          <Button icon={SlidersHorizontal} className={styles.toggle} aria-expanded={isExpanded} aria-controls={id} onClick={() => setIsExpanded((open) => !open)}>
            {activeCount ? t('Bộ lọc ({activeCount})', { activeCount }) : t('Bộ lọc')}
          </Button>
          <div id={id} className={cx(styles.others, isExpanded && styles.expanded)}>
            {others}
          </div>
        </>
      )}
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
