import { useState } from 'react';
import { Alert } from '../../../components/alert.jsx';
import { Button } from '../../../components/button.jsx';
import { ConfirmDialog, Dialog } from '../../../components/dialog.jsx';
import formStyles from '../../../components/form.module.css';
import { useApiMutation } from '../../../hooks/use-api-mutation.js';
import { ENROLLMENT_STATUS } from '../../../utils/labels.js';
import { updateEnrollment } from '../api/enrollments-api.js';
import { TRANSITION_HINTS, TRANSITION_LABELS, TRANSITIONS } from '../transitions.js';

export function EnrollmentActions({ enrollment }) {
  const [dialog, setDialog] = useState(null);
  const mutation = useApiMutation((status) => updateEnrollment(enrollment.id, status), {
    invalidate: ['enrollments', 'students', 'course', 'courses', 'dashboard', 'lesson-stats'],
    toastError: false,
    successMessage: (saved) => `${saved.student.fullName}: ${ENROLLMENT_STATUS[saved.status].label.toLowerCase()}.`,
    onSuccess: () => setDialog(null),
  });
  const [main, ...others] = TRANSITIONS[enrollment.status] ?? [];
  const student = enrollment.student.fullName;
  const close = () => {
    setDialog(null);
    mutation.reset();
  };
  const run = (status) => {
    if (status === 'revoked') setDialog('revoke');
    else mutation.mutate(status, { onError: () => setDialog('others') });
  };

  return (
    <div className={formStyles.inline}>
      {main && (
        <Button loading={mutation.isPending && dialog === null} onClick={() => run(main)} aria-label={`${TRANSITION_LABELS[main]}: ${student}`}>
          {TRANSITION_LABELS[main]}
        </Button>
      )}
      {others.length > 0 && (
        <Button variant="ghost" disabled={mutation.isPending} onClick={() => setDialog('others')} aria-label={`Thao tác khác: ${student}`}>
          Khác
        </Button>
      )}
      {dialog === 'others' && (
        <Dialog title="Cập nhật đăng ký" onClose={close} busy={mutation.isPending}>
          <p>
            <strong>{student}</strong> - {enrollment.course.name}
          </p>
          <Alert tone="error">{mutation.error?.message}</Alert>
          {(TRANSITIONS[enrollment.status] ?? []).map((status) => (
            <div key={status}>
              <Button block disabled={mutation.isPending} onClick={() => run(status)}>
                {TRANSITION_LABELS[status]}
              </Button>
              <p className={formStyles.muted}>{TRANSITION_HINTS[status]}</p>
            </div>
          ))}
        </Dialog>
      )}
      {dialog === 'revoke' && (
        <ConfirmDialog title="Thu hồi quyền học sinh?" confirmLabel="Thu hồi quyền" danger busy={mutation.isPending} error={mutation.error} onConfirm={() => mutation.mutate('revoked')} onClose={close}>
          <p>
            <strong>{student}</strong> sẽ không vào được khóa <strong>{enrollment.course.name}</strong> nữa.
          </p>
          <p>Tiến trình học tập vẫn được giữ lại và hiện lại khi cấp quyền lần nữa.</p>
        </ConfirmDialog>
      )}
    </div>
  );
}
