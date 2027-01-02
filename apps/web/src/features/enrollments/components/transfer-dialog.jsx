import { useState } from 'react';
import { Alert } from '../../../components/alert.jsx';
import { DetailList } from '../../../components/detail-list.jsx';
import { useApiMutation } from '../../../hooks/use-api-mutation.js';
import { t } from '../../../i18n/i18n.js';
import { splitErrors } from '../../../utils/form-errors.js';
import { ClassSelect } from '../../classes/components/class-select.jsx';
import { CLASS_QUERIES } from '../../classes/invalidate.js';
import { transferEnrollment } from '../api/enrollments-api.js';
import { useClassChoice } from '../hooks/use-class-choice.js';
import { useStudentEnrollments } from '../hooks/use-student-enrollments.js';
import { classNote } from '../transitions.js';
import { CoursePicker } from './course-picker.jsx';
import { EnrollmentDialog } from './enrollment-dialog.jsx';

export function TransferDialog({ enrollment, onClose }) {
  const { student, course, status } = enrollment;
  const isLearning = status === 'granted';
  const [target, setTarget] = useState(null);
  const owned = useStudentEnrollments(student.id);
  const choice = useClassChoice(isLearning ? target?.id : undefined);
  const mutation = useApiMutation(() => transferEnrollment(enrollment.id, { courseId: target.id, ...(isLearning && { classId: choice.value || null }) }), {
    invalidate: CLASS_QUERIES,
    toastError: false,
    successMessage: (saved) => t('Đã chuyển {fullName} sang {name}.{note}', { fullName: student.fullName, name: saved.course.name, note: isLearning ? ` ${classNote(saved)}` : '' }),
    onSuccess: onClose,
  });
  const errors = splitErrors(mutation.error, ['courseId', 'classId']);
  const reasonOf = ({ id }) => {
    if (id === course.id) return t('Khóa hiện tại');
    const other = owned.data?.data.find((item) => item.course.id === id);
    if (other?.status === 'granted') return t('Học sinh đang học khóa này');
    return !isLearning && ['pending', 'confirmed'].includes(other?.status) ? t('Học sinh đã đăng ký khóa này') : null;
  };

  return (
    <EnrollmentDialog title={t('Chuyển khóa')} submitLabel={t('Chuyển khóa')} wide disabled={!target || choice.isLoading} mutation={mutation} error={errors.form} onClose={onClose}>
      <DetailList
        items={[
          [t('Học sinh'), student.fullName],
          [t('Khóa hiện tại'), [course.name, enrollment.class?.name].filter(Boolean).join(' - ')],
          [t('Chuyển sang'), target?.name],
        ]}
      />
      <CoursePicker label={t('Khóa muốn chuyển đến')} value={target} onChange={setTarget} disabledReason={reasonOf} error={errors.fields.courseId} />
      {isLearning && target && <ClassSelect label={t('Lớp ở khóa mới')} courseId={target.id} value={choice.value} onChange={choice.onChange} error={errors.fields.classId} />}
      <Alert>
        {isLearning
          ? t('Khóa hiện tại dừng ngay, kết quả đã học được giữ lại. Học sinh vào khóa mới ngay. Muốn học cả hai khóa thì dùng Bổ sung khóa.')
          : t('Đăng ký khóa hiện tại sẽ dừng. Đăng ký khóa mới giữ nguyên tình trạng chờ.')}
      </Alert>
    </EnrollmentDialog>
  );
}
