import { Alert } from '../../../components/alert.jsx';
import { DetailList } from '../../../components/detail-list.jsx';
import { useApiMutation } from '../../../hooks/use-api-mutation.js';
import { t } from '../../../i18n/i18n.js';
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
      title={current ? t('Đổi lớp') : t('Xếp lớp')}
      submitLabel={current ? t('Đổi lớp') : t('Xếp lớp')}
      disabled={choice.isLoading || choice.value === choice.currentId}
      mutation={mutation}
      error={errors.form}
      onClose={onClose}
    >
      <DetailList
        items={[
          [t('Học sinh'), student.fullName],
          [t('Khóa học'), course.name],
          [t('Lớp hiện tại'), current?.name ?? t('Chưa xếp lớp')],
        ]}
      />
      <ClassSelect label={current ? t('Lớp mới') : t('Lớp học')} courseId={course.id} value={choice.value} onChange={choice.onChange} error={errors.fields.classId} />
      {current && <Alert>{choice.currentId && !choice.value ? t('Bỏ khỏi lớp thì mọi bài học bị khóa cho tới khi xếp lớp mới. Kết quả đã học vẫn giữ.') : t('Kết quả đã học vẫn giữ. Bài được mở theo lớp mới.')}</Alert>}
    </EnrollmentDialog>
  );
}
