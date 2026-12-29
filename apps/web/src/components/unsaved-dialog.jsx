import { useUnsavedChanges } from '../hooks/use-unsaved-changes.js';
import { ConfirmDialog } from './dialog.jsx';

export function UnsavedGuard({ isDirty }) {
  const blocker = useUnsavedChanges(isDirty);
  if (blocker.state !== 'blocked') return null;
  return (
    <ConfirmDialog title="Rời trang khi chưa lưu?" confirmLabel="Rời trang" cancelLabel="Ở lại" danger onConfirm={() => blocker.proceed()} onClose={() => blocker.reset()}>
      <p>Những thay đổi bạn vừa nhập sẽ bị mất.</p>
    </ConfirmDialog>
  );
}
