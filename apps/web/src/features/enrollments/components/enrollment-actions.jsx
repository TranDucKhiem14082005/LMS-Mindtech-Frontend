import { useState } from 'react';
import { Eye, Trash2 } from 'lucide-react';
import { Alert } from '../../../components/alert.jsx';
import { Button, IconButton } from '../../../components/button.jsx';
import { DeleteDialog } from '../../../components/delete-dialog.jsx';
import { ConfirmDialog, Dialog } from '../../../components/dialog.jsx';
import formStyles from '../../../components/form.module.css';
import { useApiMutation } from '../../../hooks/use-api-mutation.js';
import { ENROLLMENT_STATUS } from '../../../utils/labels.js';
import { deleteEnrollment, updateEnrollment } from '../api/enrollments-api.js';
import { TRANSITION_HINTS, TRANSITION_LABELS, TRANSITIONS } from '../transitions.js';
import { EnrollmentViewDialog } from './enrollment-view-dialog.jsx';

export function EnrollmentActions({ enrollment, onDeleted }) {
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
      <span>
        <IconButton icon={Eye} label={`Xem đăng ký: ${student}`} onClick={() => setDialog('view')} />{' '}
        {!enrollment.grantedAt && <IconButton icon={Trash2} label={`Xóa đăng ký: ${student}`} disabled={mutation.isPending} onClick={() => setDialog('delete')} />}
      </span>
      {dialog === 'view' && <EnrollmentViewDialog enrollment={enrollment} onClose={close} />}
      {dialog === 'delete' && (
        <DeleteDialog
          title="Xóa đăng ký?"
          confirmLabel="Xóa đăng ký"
          remove={() => deleteEnrollment(enrollment.id)}
          invalidate={['enrollments']}
          successMessage={`Đã xóa đăng ký của ${student}.`}
          onDeleted={onDeleted}
          onClose={close}
        >
          <p>
            Đăng ký của <strong>{student}</strong> vào khóa <strong>{enrollment.course.name}</strong> sẽ bị xóa hẳn.
          </p>
          <p>Tài khoản học sinh và khóa học vẫn giữ nguyên.</p>
        </DeleteDialog>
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
