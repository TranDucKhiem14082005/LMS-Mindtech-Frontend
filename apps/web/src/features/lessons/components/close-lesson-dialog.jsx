import { ConfirmDialog } from '../../../components/dialog.jsx';
import { useApiMutation } from '../../../hooks/use-api-mutation.js';
import { useCourse } from '../../courses/hooks/use-course.js';
import { closeLesson } from '../api/lessons-api.js';

export function CloseLessonDialog({ lesson, onClose }) {
  const course = useCourse(lesson.courseId);
  const mutation = useApiMutation(() => closeLesson(lesson.id), {
    invalidate: ['lessons', 'lesson', 'lesson-history', 'course', 'courses', 'lesson-stats', 'students', 'dashboard'],
    toastError: false,
    successMessage: `Đã khóa bài "${lesson.title}".`,
    onSuccess: onClose,
  });
  const count = course.data?.studentCount;

  return (
    <ConfirmDialog title="Khóa lại bài học?" confirmLabel="Khóa bài" danger busy={mutation.isPending} error={mutation.error} onConfirm={() => mutation.mutate()} onClose={onClose}>
      <p>
        {count === undefined ? 'Tất cả' : <strong>{count}</strong>} học sinh đang có quyền sẽ bị chặn khỏi bài <strong>{lesson.title}</strong> ngay, kể cả em đang học hoặc đang làm ôn tập.
      </p>
      <p>Tiến trình và các lượt làm bài được giữ nguyên. Giáo viên được phân công mở lại bài khi cần.</p>
    </ConfirmDialog>
  );
}
