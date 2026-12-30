import { ConfirmDialog } from '../../../components/dialog.jsx';
import { useApiMutation } from '../../../hooks/use-api-mutation.js';
import { classTitle } from '../../../utils/labels.js';
import { CLASS_QUERIES } from '../../classes/invalidate.js';
import { closeLesson } from '../api/lessons-api.js';

export function CloseLessonDialog({ lesson, courseClass, onClose }) {
  const mutation = useApiMutation(() => closeLesson(courseClass.id, lesson.id), {
    invalidate: [...CLASS_QUERIES, 'lesson-history'],
    toastError: false,
    successMessage: `Đã khóa bài "${lesson.title}" của ${classTitle(courseClass.name)}.`,
    onSuccess: onClose,
  });

  return (
    <ConfirmDialog title="Khóa lại bài học?" confirmLabel="Khóa bài" danger busy={mutation.isPending} error={mutation.error} onConfirm={() => mutation.mutate()} onClose={onClose}>
      <p>
        {courseClass.studentCount === undefined ? 'Học sinh' : `${courseClass.studentCount} học sinh`} của <strong>{classTitle(courseClass.name)}</strong> sẽ bị chặn khỏi bài <strong>{lesson.title}</strong> ngay, kể cả em đang học hoặc đang làm ôn tập.
      </p>
      <p>Các lớp khác không bị ảnh hưởng. Tiến trình và các lượt làm bài được giữ nguyên, Admin hoặc giáo viên của lớp mở lại được bài khi cần.</p>
    </ConfirmDialog>
  );
}
