import { CloudOff, Inbox, LoaderCircle, Lock, SearchX } from 'lucide-react';
import { Button } from './button.jsx';
import { t } from '../i18n/i18n.js';
import { cx } from '../utils/class-names.js';
import styles from './states.module.css';

export function Loading({ label = t('Đang tải...') }) {
  return (
    <div className={cx(styles.state, styles.loading)} role="status">
      <LoaderCircle className={styles.spin} size={32} aria-hidden="true" />
      <p>{label}</p>
    </div>
  );
}

export function EmptyState({ icon: Icon = Inbox, title, children, action }) {
  return (
    <div className={styles.state}>
      <span className={styles.circle}>
        <Icon size={28} aria-hidden="true" />
      </span>
      <p className={styles.title}>{title}</p>
      {children && <p>{children}</p>}
      {action}
    </div>
  );
}

const ERROR_TITLES = {
  403: t('Bạn không có quyền xem nội dung này'),
  404: t('Không tìm thấy nội dung'),
};

export function ErrorState({ error, onRetry, action }) {
  const isLocked = error?.code === 'LESSON_NOT_OPEN';
  const Icon = error?.status === 403 ? Lock : error?.status === 404 ? SearchX : CloudOff;
  const title = isLocked ? t('Bài học này chưa mở') : (ERROR_TITLES[error?.status] ?? t('Chưa tải được dữ liệu'));
  const canRetry = onRetry && ![403, 404].includes(error?.status);
  return (
    <div className={styles.state} role="alert">
      <span className={styles.circle}>
        <Icon size={28} aria-hidden="true" />
      </span>
      <p className={styles.title}>{title}</p>
      <p>{isLocked ? t('Giáo viên sẽ mở bài khi đến lượt học.') : error?.message}</p>
      {canRetry && <Button onClick={onRetry}>{t('Thử lại')}</Button>}
      {action}
    </div>
  );
}

const ACCESS_ERRORS = [401, 403, 404];

export function QueryView({ query, children, isEmpty, empty, errorAction, loadingLabel }) {
  if (query.isError && (query.data === undefined || ACCESS_ERRORS.includes(query.error?.status))) {
    return <ErrorState error={query.error} onRetry={() => query.refetch()} action={errorAction} />;
  }
  if (query.data === undefined) return <Loading label={loadingLabel} />;
  if (isEmpty?.(query.data)) return empty;
  return children(query.data);
}
