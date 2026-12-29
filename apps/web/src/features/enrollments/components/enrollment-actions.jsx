import { useState } from 'react';
import { ArrowRightLeft, Ban, BookPlus, ChartLine, CircleCheck, CircleX, Eye, KeyRound, RotateCcw, Trash2, Users } from 'lucide-react';
import { ActionMenu } from '../../../components/action-menu.jsx';
import { Button } from '../../../components/button.jsx';
import { DeleteDialog } from '../../../components/delete-dialog.jsx';
import { ConfirmDialog } from '../../../components/dialog.jsx';
import { useApiMutation } from '../../../hooks/use-api-mutation.js';
import { ENROLLMENT_STATUS } from '../../../utils/labels.js';
import { CLASS_QUERIES } from '../../classes/invalidate.js';
import { deleteEnrollment, updateEnrollment } from '../api/enrollments-api.js';
import { TRANSFERABLE, TRANSITIONS } from '../transitions.js';
import { AssignClassDialog } from './assign-class-dialog.jsx';
import { CreateEnrollmentDialog } from './create-enrollment-dialog.jsx';
import { EnrollmentViewDialog } from './enrollment-view-dialog.jsx';
import styles from './enrollments.module.css';
import { GrantDialog } from './grant-dialog.jsx';
import { TransferDialog } from './transfer-dialog.jsx';

function RevokeDialog({ enrollment: { id, student, course }, onClose }) {
  const mutation = useApiMutation(() => updateEnrollment(id, { status: 'revoked' }), {
    invalidate: CLASS_QUERIES,
    toastError: false,
    successMessage: `${student.fullName}: đã thu hồi.`,
    onSuccess: onClose,
  });
  return (
    <ConfirmDialog title="Thu hồi quyền học sinh?" confirmLabel="Thu hồi quyền" danger busy={mutation.isPending} error={mutation.error} onConfirm={() => mutation.mutate()} onClose={onClose}>
      <p>
        <strong>{student.fullName}</strong> sẽ không vào được khóa <strong>{course.name}</strong> nữa.
      </p>
      <p>Tiến trình học tập vẫn được giữ lại và hiện lại khi cấp quyền lần nữa.</p>
    </ConfirmDialog>
  );
}

function DeleteEnrollmentDialog({ enrollment: { id, student, course }, onDeleted, onClose }) {
  return (
    <DeleteDialog
      title="Xóa đăng ký?"
      confirmLabel="Xóa đăng ký"
      remove={() => deleteEnrollment(id)}
      invalidate={CLASS_QUERIES}
      successMessage={`Đã xóa đăng ký của ${student.fullName}.`}
      onDeleted={onDeleted}
      onClose={onClose}
    >
      <p>
        Đăng ký của <strong>{student.fullName}</strong> vào khóa <strong>{course.name}</strong> sẽ bị xóa hẳn.
      </p>
      <p>Tài khoản học sinh và khóa học vẫn giữ nguyên.</p>
    </DeleteDialog>
  );
}

function mainActionOf(enrollment) {
  if (enrollment.status === 'granted') return enrollment.class ? 'transfer' : 'class';
  if (enrollment.transferredTo) return null;
  return TRANSITIONS[enrollment.status]?.includes('granted') ? 'grant' : 'reopen';
}

// byCourse: danh sách của riêng một học sinh, nên nút được phân biệt bằng tên khóa.
export function EnrollmentActions({ enrollment, byCourse = false, onDeleted }) {
  const [dialog, setDialog] = useState(null);
  const change = useApiMutation((status) => updateEnrollment(enrollment.id, { status }), {
    invalidate: CLASS_QUERIES,
    successMessage: (saved) => `${enrollment.student.fullName}: ${ENROLLMENT_STATUS[saved.status].label.toLowerCase()}.`,
  });
  const { status, student, course, grantedAt } = enrollment;
  const can = (next) => TRANSITIONS[status]?.includes(next);
  const subject = byCourse ? course.name : student.fullName;
  const open = (name) => () => setDialog(name);
  const move = (next) => () => change.mutate(next);
  const close = () => setDialog(null);

  const actions = [
    can('granted') && { key: 'grant', label: 'Cấp quyền', icon: KeyRound, onSelect: open('grant') },
    can('confirmed') && { key: 'confirm', label: 'Xác nhận đăng ký', icon: CircleCheck, onSelect: move('confirmed') },
    can('pending') && { key: 'reopen', label: 'Mở lại đăng ký', icon: RotateCcw, onSelect: move('pending') },
    status === 'granted' && { key: 'class', label: enrollment.class ? 'Đổi lớp' : 'Xếp lớp', icon: Users, onSelect: open('class') },
    TRANSFERABLE.includes(status) && { key: 'transfer', label: 'Chuyển khóa', icon: ArrowRightLeft, onSelect: open('transfer') },
    !byCourse && { key: 'add', label: 'Bổ sung khóa', icon: BookPlus, onSelect: open('add') },
    { key: 'view', label: 'Xem đăng ký', icon: Eye, onSelect: open('view') },
    grantedAt && { key: 'progress', label: 'Xem tiến trình', icon: ChartLine, to: `/admin/courses/${course.id}/students/${student.id}` },
    can('rejected') && { key: 'reject', label: 'Từ chối', icon: CircleX, onSelect: move('rejected') },
    can('cancelled') && { key: 'cancel', label: 'Hủy đăng ký', icon: Ban, onSelect: move('cancelled') },
    can('revoked') && { key: 'revoke', label: 'Thu hồi quyền', icon: Ban, danger: true, onSelect: open('revoke') },
    !grantedAt && { key: 'delete', label: 'Xóa đăng ký', icon: Trash2, danger: true, onSelect: open('delete') },
  ].filter(Boolean);
  const mainKey = mainActionOf(enrollment);
  const main = actions.find(({ key }) => key === mainKey);

  return (
    <div className={styles.row}>
      {main && (
        <Button loading={change.isPending} onClick={main.onSelect} aria-label={`${main.label}: ${subject}`}>
          {main.label}
        </Button>
      )}
      <ActionMenu label={`Thao tác khác: ${subject}`} items={actions.filter((action) => action !== main)} />
      {dialog === 'grant' && <GrantDialog enrollment={enrollment} onClose={close} />}
      {dialog === 'class' && <AssignClassDialog enrollment={enrollment} onClose={close} />}
      {dialog === 'transfer' && <TransferDialog enrollment={enrollment} onClose={close} />}
      {dialog === 'add' && <CreateEnrollmentDialog student={student} onClose={close} />}
      {dialog === 'view' && <EnrollmentViewDialog enrollment={enrollment} onClose={close} />}
      {dialog === 'revoke' && <RevokeDialog enrollment={enrollment} onClose={close} />}
      {dialog === 'delete' && <DeleteEnrollmentDialog enrollment={enrollment} onDeleted={onDeleted} onClose={close} />}
    </div>
  );
}
