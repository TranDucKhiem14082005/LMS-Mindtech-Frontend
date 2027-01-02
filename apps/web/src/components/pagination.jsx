import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from './button.jsx';
import styles from './pagination.module.css';
import { t, withCount } from '../i18n/i18n.js';

export function Pagination({ meta, onChange, unit = t('kết quả') }) {
  const totalPages = Math.max(1, Math.ceil(meta.total / meta.pageSize));
  return (
    <nav className={styles.pagination} aria-label={t('Phân trang {unit}', { unit: withCount(unit, meta.total) })}>
      <p className={styles.total}>
        {meta.total} {withCount(unit, meta.total)}
      </p>
      {(totalPages > 1 || meta.page > 1) && (
        <div className={styles.controls}>
          <Button icon={ChevronLeft} disabled={meta.page <= 1} onClick={() => onChange(meta.page - 1)}>
            {t('Trước')}
          </Button>
          <span aria-live="polite">
            {t('Trang {page}/{totalPages}', { page: meta.page, totalPages })}
          </span>
          <Button disabled={meta.page >= totalPages} onClick={() => onChange(meta.page + 1)}>
            {t('Sau')}
            <ChevronRight size={20} aria-hidden="true" />
          </Button>
        </div>
      )}
    </nav>
  );
}
