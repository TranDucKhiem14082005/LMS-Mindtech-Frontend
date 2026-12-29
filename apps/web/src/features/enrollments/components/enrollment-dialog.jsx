import { Alert } from '../../../components/alert.jsx';
import { Button } from '../../../components/button.jsx';
import { Dialog, DialogActions } from '../../../components/dialog.jsx';

export function EnrollmentDialog({ title, submitLabel, disabled, mutation, error, wide, onClose, children }) {
  return (
    <Dialog title={title} onClose={onClose} busy={mutation.isPending} wide={wide}>
      {children}
      <Alert tone="error">{error}</Alert>
      <DialogActions>
        <Button onClick={onClose} disabled={mutation.isPending}>
          Hủy
        </Button>
        <Button variant="primary" disabled={disabled} loading={mutation.isPending} onClick={() => mutation.mutate()}>
          {submitLabel}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
