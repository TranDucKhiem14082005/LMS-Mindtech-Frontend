import { useApiMutation } from '../hooks/use-api-mutation.js';
import { ConfirmDialog } from './dialog.jsx';

export function DeleteDialog({ title, name, children, remove, invalidate, successMessage, onDeleted, onClose, confirmLabel = 'Xóa' }) {
  const mutation = useApiMutation(remove, {
    invalidate,
    toastError: false,
    successMessage,
    onSuccess: () => {
      onClose();
      onDeleted?.();
    },
  });
  return (
    <ConfirmDialog title={title} confirmLabel={confirmLabel} danger busy={mutation.isPending} error={mutation.error} onConfirm={() => mutation.mutate()} onClose={onClose}>
      {name && (
        <p>
          <strong>{name}</strong>
        </p>
      )}
      {children}
    </ConfirmDialog>
  );
}
