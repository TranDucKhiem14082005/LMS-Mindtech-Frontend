import { DeleteDialog } from '../../../components/delete-dialog.jsx';
import { deleteLesson } from '../api/lessons-api.js';

export function DeleteLessonDialog({ lesson, onDeleted, onClose }) {
  return (
    <DeleteDialog
      title="Xóa bài học?"
      name={lesson.title}
      confirmLabel="Xóa bài học"
      remove={() => deleteLesson(lesson.id)}
      invalidate={['lessons', 'lesson-stats', 'classes', 'class', 'course', 'courses']}
      successMessage="Đã xóa bài học."
      onDeleted={onDeleted}
      onClose={onClose}
    >
      <p>Nội dung, tệp và câu hỏi của bài cũng bị xóa, không khôi phục được.</p>
      <p>Bài đã có học sinh xem hoặc làm ôn tập thì không xóa được, chỉ ẩn được: mở bài và bỏ chọn "Đang sử dụng".</p>
    </DeleteDialog>
  );
}
