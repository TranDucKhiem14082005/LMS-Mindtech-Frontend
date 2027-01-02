import { useId, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useDebouncedValue } from '../hooks/use-debounced-value.js';
import { FieldError, TextField } from './fields.jsx';
import { QueryView } from './states.jsx';
import styles from './entity-picker.module.css';
import { t } from '../i18n/i18n.js';

export function EntityPicker({ label, searchLabel, queryKey, fetchPage, value, onChange, renderItem, disabledReason, emptyText, error }) {
  const id = useId();
  const [text, setText] = useState('');
  const q = useDebouncedValue(text.trim());
  const query = useQuery({
    queryKey: [...queryKey, 'picker', q],
    queryFn: ({ signal }) => fetchPage({ q, pageSize: 20 }, signal),
    placeholderData: (previous) => previous,
  });

  return (
    <fieldset className={styles.picker} aria-describedby={error ? `${id}-error` : undefined}>
      <legend className={styles.legend}>{label}</legend>
      <TextField type="search" label={searchLabel} value={text} maxLength={100} onChange={(event) => setText(event.target.value)} />
      <QueryView query={query} isEmpty={({ data }) => data.length === 0} empty={<p className={styles.note}>{emptyText}</p>}>
        {({ data, meta }) => (
          <>
            <div className={styles.list}>
              {data.map((item) => {
                const reason = disabledReason?.(item);
                const { title, detail } = renderItem(item);
                return (
                  <label key={item.id} className={styles.option} data-disabled={reason ? true : undefined}>
                    <input type="radio" name={id} checked={value?.id === item.id} disabled={Boolean(reason)} onChange={() => onChange(item)} />
                    <span>
                      <span className={styles.title}>{title}</span>
                      <span className={styles.detail}>{reason ?? detail}</span>
                    </span>
                  </label>
                );
              })}
            </div>
            {meta.total > data.length && (
              <p className={styles.note}>
                {t('Hiển thị {count}/{total}. Tìm theo tên để thu hẹp.', { count: data.length, total: meta.total })}
              </p>
            )}
          </>
        )}
      </QueryView>
      <FieldError id={`${id}-error`}>{error}</FieldError>
    </fieldset>
  );
}
