import { Alert } from '../../../components/alert.jsx';
import { Button } from '../../../components/button.jsx';
import { Dialog, DialogActions } from '../../../components/dialog.jsx';
import { t } from '../../../i18n/i18n.js';

export function EnrollmentDialog({ title, submitLabel, disabled, mutation, error, wide, onClose, children }) {
  return (
    <Dialog title={title} onClose={onClose} busy={mutation.isPending} wide={wide}>
      {children}
      <Alert tone="error">{error}</Alert>
      <DialogActions>
        <Button onClick={onClose} disabled={mutation.isPending}>
          {t('Hủy')}
        </Button>
        <Button variant="primary" disabled={disabled} loading={mutation.isPending} onClick={() => mutation.mutate()}>
          {submitLabel}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
