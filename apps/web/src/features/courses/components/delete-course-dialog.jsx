import { DeleteDialog } from '../../../components/delete-dialog.jsx';
import { deleteCourse } from '../api/courses-api.js';

export function DeleteCourseDialog({ course, onDeleted, onClose }) {
  return (
    <DeleteDialog
      title="Xóa khóa học?"
      name={course.name}
      confirmLabel="Xóa khóa học"
      remove={() => deleteCourse(course.id)}
      invalidate={['courses', 'programs', 'dashboard']}
      successMessage={`Đã xóa khóa học ${course.name}.`}
      onDeleted={onDeleted}
      onClose={onClose}
    >
      <p>Mọi lớp, bài học, tệp, câu hỏi và phân công giáo viên của khóa sẽ bị xóa hẳn, không khôi phục được.</p>
      <p>Khóa đã có đăng ký thì không xóa được. Hãy chuyển khóa sang ngừng hoạt động.</p>
    </DeleteDialog>
  );
}
