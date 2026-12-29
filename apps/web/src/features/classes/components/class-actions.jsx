import { useState } from 'react';
import { CircleStop, Pencil, Play, RotateCcw, Trash2 } from 'lucide-react';
import { ActionMenu } from '../../../components/action-menu.jsx';
import { Button } from '../../../components/button.jsx';
import { DeleteDialog } from '../../../components/delete-dialog.jsx';
import { ConfirmDialog } from '../../../components/dialog.jsx';
import { useApiMutation } from '../../../hooks/use-api-mutation.js';
import { classTitle } from '../../../utils/labels.js';
import { deleteClass, updateClass } from '../api/classes-api.js';
import { CLASS_QUERIES } from '../invalidate.js';
import { ClassFormDialog } from './class-form-dialog.jsx';

const STEPS = {
  upcoming: { to: 'active', icon: Play, label: 'Bắt đầu học', title: 'Bắt đầu lớp học?', done: 'đang học', text: 'Giáo viên của lớp mở bài được cho học sinh từ lúc này.' },
  active: { to: 'finished', icon: CircleStop, label: 'Kết thúc lớp', title: 'Kết thúc lớp học?', done: 'đã kết thúc', text: 'Lớp không nhận thêm học sinh và không mở thêm bài. Học sinh vẫn xem lại được bài đã mở.' },
  finished: { to: 'active', icon: RotateCcw, label: 'Mở lại lớp', title: 'Mở lại lớp học?', done: 'đang học', text: 'Lớp nhận thêm học sinh và giáo viên mở tiếp được bài.' },
};
// Lớp vừa xóa không được tải lại, nên bỏ khóa truy vấn của riêng nó.
const AFTER_DELETE = CLASS_QUERIES.filter((key) => key !== 'class');

function StatusDialog({ courseClass, step, onClose }) {
  const mutation = useApiMutation(() => updateClass(courseClass.id, { status: step.to }), {
    invalidate: CLASS_QUERIES,
    toastError: false,
    successMessage: `${classTitle(courseClass.name).replace(/^l/, 'L')} ${step.done}.`,
    onSuccess: onClose,
  });
  return (
    <ConfirmDialog title={step.title} confirmLabel={step.label} busy={mutation.isPending} error={mutation.error} onConfirm={() => mutation.mutate()} onClose={onClose}>
      <p>
        <strong>{courseClass.name}</strong>
      </p>
      <p>{step.text}</p>
    </ConfirmDialog>
  );
}

export function ClassActions({ courseClass, hasEditButton = false, onDeleted }) {
  const [dialog, setDialog] = useState(null);
  const [step, setStep] = useState(null);
  const close = () => setDialog(null);
  const next = STEPS[courseClass.status];
  return (
    <>
      {hasEditButton && (
        <Button icon={Pencil} onClick={() => setDialog('edit')}>
          Sửa lớp
        </Button>
      )}
      <ActionMenu
        label={`Thao tác: ${courseClass.name}`}
        items={[
          !hasEditButton && { label: 'Sửa lớp', icon: Pencil, onSelect: () => setDialog('edit') },
          {
            label: next.label,
            icon: next.icon,
            onSelect: () => {
              setStep(next);
              setDialog('status');
            },
          },
          { label: 'Xóa lớp', icon: Trash2, danger: true, onSelect: () => setDialog('delete') },
        ]}
      />
      {dialog === 'edit' && <ClassFormDialog courseId={courseClass.course.id} courseClass={courseClass} onClose={close} />}
      {dialog === 'status' && <StatusDialog courseClass={courseClass} step={step} onClose={close} />}
      {dialog === 'delete' && (
        <DeleteDialog
          title="Xóa lớp học?"
          name={courseClass.name}
          confirmLabel="Xóa lớp"
          remove={() => deleteClass(courseClass.id)}
          invalidate={AFTER_DELETE}
          successMessage={`Đã xóa ${classTitle(courseClass.name)}.`}
          onDeleted={onDeleted}
          onClose={close}
        >
          <p>Lớp bị xóa hẳn, không khôi phục được. Khóa học và tài khoản giáo viên vẫn giữ nguyên.</p>
          <p>Lớp đã có học sinh hoặc đã mở bài thì không xóa được. Hãy chuyển sang đã kết thúc.</p>
        </DeleteDialog>
      )}
    </>
  );
}
