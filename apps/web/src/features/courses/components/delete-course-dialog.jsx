import { DeleteDialog } from '../../../components/delete-dialog.jsx';
import { t } from '../../../i18n/i18n.js';
import { deleteCourse } from '../api/courses-api.js';

export function DeleteCourseDialog({ course, onDeleted, onClose }) {
  return (
    <DeleteDialog
      title={t('Xóa khóa học?')}
      name={course.name}
      confirmLabel={t('Xóa khóa học')}
      remove={() => deleteCourse(course.id)}
      invalidate={['courses', 'programs', 'dashboard']}
      successMessage={t('Đã xóa khóa học {name}.', { name: course.name })}
      onDeleted={onDeleted}
      onClose={onClose}
    >
      <p>{t('Mọi lớp, bài học, tệp, câu hỏi và phân công giáo viên của khóa sẽ bị xóa hẳn, không khôi phục được.')}</p>
      <p>{t('Khóa đã có đăng ký thì không xóa được. Hãy chuyển khóa sang ngừng hoạt động.')}</p>
    </DeleteDialog>
  );
}
