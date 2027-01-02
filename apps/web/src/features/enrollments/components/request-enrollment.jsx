import { useQueryClient } from '@tanstack/react-query';
import { StatusBadge } from '../../../components/badge.jsx';
import { Button, ButtonLink } from '../../../components/button.jsx';
import { useApiMutation } from '../../../hooks/use-api-mutation.js';
import { rich, t } from '../../../i18n/i18n.js';
import { MY_ENROLLMENT_STATUS } from '../../../utils/labels.js';
import { requestEnrollment } from '../api/enrollments-api.js';

const CAN_REQUEST = [undefined, 'rejected', 'cancelled'];
const HINTS = {
  pending: t('Em chờ nhé. Trung tâm cấp quyền xong là em vào học được.'),
  confirmed: t('Em chờ nhé. Trung tâm cấp quyền xong là em vào học được.'),
  revoked: t('Em hỏi trung tâm nếu muốn học tiếp.'),
};

export function MyEnrollmentStatus({ status, transferredTo }) {
  if (transferredTo) {
    return (
      <p>
        {rich('Đã chuyển sang khóa {course}', { course: <strong>{transferredTo.name}</strong> })}
      </p>
    );
  }
  return (
    <div>
      <StatusBadge map={MY_ENROLLMENT_STATUS} value={status} />
    </div>
  );
}

export function RequestEnrollment({ course, enrollment }) {
  const status = enrollment?.status;
  const queryClient = useQueryClient();
  const mutation = useApiMutation(() => requestEnrollment(course.id), {
    invalidate: ['my-enrollments'],
    successMessage: t('Đã gửi yêu cầu học khóa {name}. Em chờ trung tâm cấp quyền nhé.', { name: course.name }),
  });
  const send = () => mutation.mutate(undefined, { onError: (error) => error.status === 409 && queryClient.invalidateQueries({ queryKey: ['my-enrollments'] }) });

  return (
    <>
      {enrollment && <MyEnrollmentStatus {...enrollment} />}
      {HINTS[status] && !enrollment.transferredTo && <p>{HINTS[status]}</p>}
      {status === 'granted' && (
        <ButtonLink variant="primary" size="large" to={`/student/courses/${course.id}`} aria-label={t('Vào học khóa {name}', { name: course.name })}>
          {t('Vào học')}
        </ButtonLink>
      )}
      {CAN_REQUEST.includes(status) && (
        <Button variant="primary" size="large" loading={mutation.isPending} onClick={send} aria-label={t('Gửi yêu cầu học khóa {name}', { name: course.name })}>
          {status ? t('Gửi lại yêu cầu') : t('Gửi yêu cầu')}
        </Button>
      )}
    </>
  );
}
