import { useState } from 'react';
import { ClipboardList, GraduationCap } from 'lucide-react';
import { Alert } from '../../../components/alert.jsx';
import { ChoiceCards } from '../../../components/choice-cards.jsx';
import { EntityPicker } from '../../../components/entity-picker.jsx';
import formStyles from '../../../components/form.module.css';
import { useApiMutation } from '../../../hooks/use-api-mutation.js';
import { t } from '../../../i18n/i18n.js';
import { splitErrors } from '../../../utils/form-errors.js';
import { ENROLLMENT_STATUS, identityOf } from '../../../utils/labels.js';
import { ClassSelect } from '../../classes/components/class-select.jsx';
import { CLASS_QUERIES } from '../../classes/invalidate.js';
import { listUsers } from '../../users/api/users-api.js';
import { createEnrollment } from '../api/enrollments-api.js';
import { useClassChoice } from '../hooks/use-class-choice.js';
import { useStudentEnrollments } from '../hooks/use-student-enrollments.js';
import { classNote } from '../transitions.js';
import { CoursePicker } from './course-picker.jsx';
import { EnrollmentDialog } from './enrollment-dialog.jsx';
import styles from './enrollments.module.css';

const MODES = [
  { value: 'grant', label: t('Cho vào học ngay'), icon: GraduationCap },
  { value: 'record', label: t('Chỉ ghi nhận đăng ký'), icon: ClipboardList },
];

function OwnedCourses({ enrollments }) {
  if (enrollments.length === 0) return <p className={formStyles.muted}>{t('Học sinh chưa có khóa nào.')}</p>;
  return (
    <div>
      <p className={formStyles.strong}>{t('Khóa đang có')}</p>
      <ul className={styles.owned}>
        {enrollments.map((item) => (
          <li key={item.id}>
            {item.course.name}
            <span className={formStyles.muted}> - {[ENROLLMENT_STATUS[item.status].label.toLowerCase(), item.class?.name].filter(Boolean).join(', ')}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

const titleOf = (course, student) => {
  if (student) return t('Bổ sung khóa cho {fullName}', { fullName: student.fullName });
  return course ? t('Thêm học sinh vào {name}', { name: course.name }) : t('Thêm học sinh vào khóa');
};

export function CreateEnrollmentDialog({ course: fixedCourse, student: fixedStudent, defaultClassId, onClose }) {
  const [student, setStudent] = useState(fixedStudent ?? null);
  const [course, setCourse] = useState(fixedCourse ?? null);
  const [mode, setMode] = useState('grant');
  const isGranting = mode === 'grant';
  const owned = useStudentEnrollments(student?.id);
  const enrollments = owned.data?.data ?? [];
  const existing = enrollments.find((item) => item.course.id === course?.id);
  const choice = useClassChoice(isGranting ? course?.id : undefined, defaultClassId ? { id: defaultClassId } : existing?.class);

  const mutation = useApiMutation(
    () => createEnrollment({ studentId: student.id, courseId: course.id, ...(isGranting && { grant: true, classId: choice.value || null }) }),
    {
      invalidate: CLASS_QUERIES,
      toastError: false,
      successMessage: (saved) => (isGranting ? t('{fullName} đã vào khóa {name}. {saved}', { fullName: student.fullName, name: course.name, saved: classNote(saved) }) : t('Đã ghi nhận đăng ký của {fullName}. Cấp quyền để học sinh vào học.', { fullName: student.fullName })),
      onSuccess: onClose,
    },
  );
  const errors = splitErrors(mutation.error, ['studentId', 'courseId', 'classId']);

  // Cho vào học dùng lại được đăng ký cũ; ghi nhận thì mỗi khóa chỉ có một đăng ký.
  const reasonOf = ({ id }) => {
    const other = enrollments.find((item) => item.course.id === id);
    if (!other) return null;
    if (other.status === 'granted') return t('Học sinh đang học khóa này');
    return isGranting ? null : t('Đã có đăng ký: {label}', { label: ENROLLMENT_STATUS[other.status].label.toLowerCase() });
  };
  const reason = course && reasonOf(course);

  return (
    <EnrollmentDialog
      title={titleOf(fixedCourse, fixedStudent)}
      submitLabel={isGranting ? t('Cho vào học') : t('Ghi nhận đăng ký')}
      wide
      disabled={!student || !course || Boolean(reason) || owned.isLoading || choice.isLoading}
      mutation={mutation}
      error={errors.form}
      onClose={onClose}
    >
      <div className={formStyles.grid}>
        {!fixedStudent && (
          <EntityPicker
            label={t('Học sinh')}
            searchLabel={t('Tìm học sinh theo tên, email, tên tài khoản')}
            queryKey={['users', 'student']}
            fetchPage={(params, signal) => listUsers({ ...params, role: 'student', status: 'active' }, signal)}
            value={student}
            onChange={setStudent}
            renderItem={(user) => ({ title: user.fullName, detail: identityOf(user) })}
            emptyText={t('Không tìm thấy học sinh đang hoạt động.')}
            error={errors.fields.studentId}
          />
        )}
        {!fixedCourse && <CoursePicker label={t('Khóa học')} value={course} onChange={setCourse} disabledReason={reasonOf} error={errors.fields.courseId} />}
      </div>
      {student && owned.data && <OwnedCourses enrollments={enrollments} />}
      {reason && <Alert tone="warning">{`${course.name}: ${reason.toLowerCase()}.`}</Alert>}
      <ChoiceCards legend={t('Cách ghi nhận')} options={MODES} value={mode} onChange={setMode} />
      {isGranting && course && !reason && <ClassSelect courseId={course.id} value={choice.value} onChange={choice.onChange} error={errors.fields.classId} />}
      {isGranting && course?.status && course.status !== 'active' && <Alert tone="warning">{t('Khóa này chưa hoạt động nên học sinh chưa vào học được.')}</Alert>}
    </EnrollmentDialog>
  );
}
