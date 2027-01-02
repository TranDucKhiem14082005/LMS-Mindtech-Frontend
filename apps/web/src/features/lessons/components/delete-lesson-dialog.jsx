import { DeleteDialog } from '../../../components/delete-dialog.jsx';
import { t } from '../../../i18n/i18n.js';
import { deleteLesson } from '../api/lessons-api.js';

export function DeleteLessonDialog({ lesson, onDeleted, onClose }) {
  return (
    <DeleteDialog
      title={t('Xóa bài học?')}
      name={lesson.title}
      confirmLabel={t('Xóa bài học')}
      remove={() => deleteLesson(lesson.id)}
      invalidate={['lessons', 'lesson-stats', 'classes', 'class', 'course', 'courses']}
      successMessage={t('Đã xóa bài học.')}
      onDeleted={onDeleted}
      onClose={onClose}
    >
      <p>{t('Nội dung, tệp và câu hỏi của bài cũng bị xóa, không khôi phục được.')}</p>
      <p>{t('Bài đã có học sinh xem hoặc làm ôn tập thì không xóa được, chỉ ẩn được: mở bài và bỏ chọn "Đang sử dụng".')}</p>
    </DeleteDialog>
  );
}
