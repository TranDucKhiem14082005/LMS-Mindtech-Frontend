import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from './button.jsx';
import styles from './pagination.module.css';

export function Pagination({ meta, onChange, unit = 'kết quả' }) {
  const totalPages = Math.max(1, Math.ceil(meta.total / meta.pageSize));
  return (
    <nav className={styles.pagination} aria-label={`Phân trang ${unit}`}>
      <p className={styles.total}>
        {meta.total} {unit}
      </p>
      {(totalPages > 1 || meta.page > 1) && (
        <div className={styles.controls}>
          <Button icon={ChevronLeft} disabled={meta.page <= 1} onClick={() => onChange(meta.page - 1)}>
            Trước
          </Button>
          <span aria-live="polite">
            Trang {meta.page}/{totalPages}
          </span>
          <Button disabled={meta.page >= totalPages} onClick={() => onChange(meta.page + 1)}>
            Sau
            <ChevronRight size={20} aria-hidden="true" />
          </Button>
        </div>
      )}
    </nav>
  );
}
