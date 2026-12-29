import { Alert } from '../../../components/alert.jsx';
import { DetailList } from '../../../components/detail-list.jsx';
import { useApiMutation } from '../../../hooks/use-api-mutation.js';
import { splitErrors } from '../../../utils/form-errors.js';
import { ClassSelect } from '../../classes/components/class-select.jsx';
import { CLASS_QUERIES } from '../../classes/invalidate.js';
import { updateEnrollment } from '../api/enrollments-api.js';
import { useClassChoice } from '../hooks/use-class-choice.js';
import { classNote } from '../transitions.js';
import { EnrollmentDialog } from './enrollment-dialog.jsx';

export function AssignClassDialog({ enrollment, onClose }) {
  const { student, course, class: current } = enrollment;
  const choice = useClassChoice(course.id, current);
  const mutation = useApiMutation(() => updateEnrollment(enrollment.id, { classId: choice.value || null }), {
    invalidate: CLASS_QUERIES,
    toastError: false,
    successMessage: (saved) => `${student.fullName}: ${classNote(saved)}`,
    onSuccess: onClose,
  });
  const errors = splitErrors(mutation.error, ['classId']);

  return (
    <EnrollmentDialog
      title={current ? 'Đổi lớp' : 'Xếp lớp'}
      submitLabel={current ? 'Đổi lớp' : 'Xếp lớp'}
      disabled={choice.isLoading || choice.value === choice.currentId}
      mutation={mutation}
      error={errors.form}
      onClose={onClose}
    >
      <DetailList
        items={[
          ['Học sinh', student.fullName],
          ['Khóa học', course.name],
          ['Lớp hiện tại', current?.name ?? 'Chưa xếp lớp'],
        ]}
      />
      <ClassSelect label={current ? 'Lớp mới' : 'Lớp học'} courseId={course.id} value={choice.value} onChange={choice.onChange} error={errors.fields.classId} />
      {current && <Alert>{choice.currentId && !choice.value ? 'Bỏ khỏi lớp thì mọi bài học bị khóa cho tới khi xếp lớp mới. Kết quả đã học vẫn giữ.' : 'Kết quả đã học vẫn giữ. Bài được mở theo lớp mới.'}</Alert>}
    </EnrollmentDialog>
  );
}
