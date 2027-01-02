import { useUnsavedChanges } from '../hooks/use-unsaved-changes.js';
import { ConfirmDialog } from './dialog.jsx';
import { t } from '../i18n/i18n.js';

export function UnsavedGuard({ isDirty }) {
  const blocker = useUnsavedChanges(isDirty);
  if (blocker.state !== 'blocked') return null;
  return (
    <ConfirmDialog title={t('Rời trang khi chưa lưu?')} confirmLabel={t('Rời trang')} cancelLabel={t('Ở lại')} danger onConfirm={() => blocker.proceed()} onClose={() => blocker.reset()}>
      <p>{t('Những thay đổi bạn vừa nhập sẽ bị mất.')}</p>
    </ConfirmDialog>
  );
}
