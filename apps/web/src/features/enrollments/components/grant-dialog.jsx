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

export function GrantDialog({ enrollment, onClose }) {
  const { student, course } = enrollment;
  const choice = useClassChoice(course.id, enrollment.class);
  const mutation = useApiMutation(() => updateEnrollment(enrollment.id, { status: 'granted', classId: choice.value || null }), {
    invalidate: CLASS_QUERIES,
    toastError: false,
    successMessage: (saved) => t('{fullName}: đã cấp quyền. {saved}', { fullName: student.fullName, saved: classNote(saved) }),
    onSuccess: onClose,
  });
  const errors = splitErrors(mutation.error, ['classId']);

  return (
    <EnrollmentDialog title={t('Cấp quyền và xếp lớp')} submitLabel={t('Cấp quyền')} disabled={choice.isLoading} mutation={mutation} error={errors.form} onClose={onClose}>
      <DetailList
        items={[
          [t('Học sinh'), student.fullName],
          [t('Khóa học'), course.name],
        ]}
      />
      <ClassSelect courseId={course.id} value={choice.value} onChange={choice.onChange} error={errors.fields.classId} />
    </EnrollmentDialog>
  );
}
