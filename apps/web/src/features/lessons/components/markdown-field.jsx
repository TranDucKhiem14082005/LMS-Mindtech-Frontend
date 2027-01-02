import { useId, useState } from 'react';
import { t } from '../../../i18n/i18n.js';
import { cx } from '../../../utils/class-names.js';
import { MarkdownView } from '../../../components/markdown-view.jsx';
import { TextareaField } from '../../../components/fields.jsx';
import styles from './markdown-field.module.css';

export function MarkdownField({ label, value, rows, ...rest }) {
  const [isPreview, setIsPreview] = useState(false);
  const id = useId();
  return (
    <div className={styles.field} role="group" aria-labelledby={isPreview ? id : undefined} aria-label={isPreview ? undefined : label}>
      <div className={styles.toggle}>
        {[
          [false, t('Soạn')],
          [true, t('Xem trước')],
        ].map(([mode, text]) => (
          <button key={text} type="button" aria-pressed={isPreview === mode} aria-label={`${text}: ${label}`} className={cx(styles.mode, isPreview === mode && styles.active)} onClick={() => setIsPreview(mode)}>
            {text}
          </button>
        ))}
      </div>
      {isPreview ? (
        <div>
          <p id={id} className={styles.label}>
            {label}
          </p>
          <div className={styles.preview}>{value.trim() ? <MarkdownView>{value}</MarkdownView> : <p className={styles.empty}>{t('Chưa có nội dung.')}</p>}</div>
        </div>
      ) : (
        <TextareaField label={label} value={value} rows={rows} hint={t('Định dạng Markdown: # Tiêu đề, **đậm**, - danh sách, [chữ](https://...)')} {...rest} />
      )}
    </div>
  );
}
