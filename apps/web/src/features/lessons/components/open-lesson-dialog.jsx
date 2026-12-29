import { ConfirmDialog } from '../../../components/dialog.jsx';
import { useApiMutation } from '../../../hooks/use-api-mutation.js';
import { useCourse } from '../../courses/hooks/use-course.js';
import { openLesson } from '../api/lessons-api.js';

export function OpenLessonDialog({ lesson, onClose }) {
  const course = useCourse(lesson.courseId);
  const mutation = useApiMutation(() => openLesson(lesson.id), {
    invalidate: ['lessons', 'lesson', 'lesson-history', 'course', 'courses', 'lesson-stats', 'students', 'dashboard'],
    toastError: false,
    successMessage: `Đã mở bài "${lesson.title}".`,
    onSuccess: onClose,
  });
  const count = course.data?.studentCount;

  return (
    <ConfirmDialog title="Mở bài học?" confirmLabel="Mở bài" busy={mutation.isPending} error={mutation.error} onConfirm={() => mutation.mutate()} onClose={onClose}>
      <p>
        Bài <strong>{lesson.title}</strong> sẽ mở cho {count === undefined ? 'tất cả' : <strong>{count}</strong>} học sinh đang có quyền
        {course.data && (
          <>
            {' '}
            vào khóa <strong>{course.data.name}</strong>
          </>
        )}
        .
      </p>
      <p>Học sinh được cấp quyền sau này cũng học được bài này. Muốn khóa lại bài đã mở thì báo Admin.</p>
    </ConfirmDialog>
  );
}
