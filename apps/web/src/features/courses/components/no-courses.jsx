import { ButtonLink } from '../../../components/button.jsx';
import { EmptyState } from '../../../components/states.jsx';

export function NoCourses() {
  return (
    <EmptyState
      title="Em chưa có khóa học nào"
      action={
        <ButtonLink variant="primary" size="large" to="/student/courses/register">
          Đăng ký khóa học
        </ButtonLink>
      }
    >
      Em chọn khóa học và gửi yêu cầu. Trung tâm cấp quyền xong là em vào học được.
    </EmptyState>
  );
}
