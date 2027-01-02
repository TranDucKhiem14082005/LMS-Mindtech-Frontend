import { ButtonLink } from '../../../components/button.jsx';
import { EmptyState } from '../../../components/states.jsx';
import { t } from '../../../i18n/i18n.js';

export function NoCourses() {
  return (
    <EmptyState
      title={t('Em chưa có khóa học nào')}
      action={
        <ButtonLink variant="primary" size="large" to="/student/courses/register">
          {t('Đăng ký khóa học')}
        </ButtonLink>
      }
    >
      {t('Em chọn khóa học và gửi yêu cầu. Trung tâm cấp quyền xong là em vào học được.')}
    </EmptyState>
  );
}
