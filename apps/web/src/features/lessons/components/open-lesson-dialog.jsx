import { ConfirmDialog } from '../../../components/dialog.jsx';
import { useApiMutation } from '../../../hooks/use-api-mutation.js';
import { useClass } from '../../classes/hooks/use-classes.js';
import { CLASS_QUERIES } from '../../classes/invalidate.js';
import { openLesson } from '../api/lessons-api.js';

export function OpenLessonDialog({ lesson, courseClass, onClose }) {
  const detail = useClass(courseClass.id).data;
  const mutation = useApiMutation(() => openLesson(courseClass.id, lesson.id), {
    invalidate: [...CLASS_QUERIES, 'lesson-history'],
    toastError: false,
    successMessage: `Đã mở bài "${lesson.title}" cho ${courseClass.name}.`,
    onSuccess: onClose,
  });

  return (
    <ConfirmDialog title="Mở bài học?" confirmLabel="Mở bài" busy={mutation.isPending} error={mutation.error} onConfirm={() => mutation.mutate()} onClose={onClose}>
      <p>
        Bài <strong>{lesson.title}</strong> sẽ mở cho {detail ? <strong>{detail.studentCount}</strong> : 'mọi'} học sinh của <strong>{courseClass.name}</strong>
        {detail && `, khóa ${detail.course.name}`}.
      </p>
      <p>Các lớp khác không thay đổi. Học sinh vào lớp sau này cũng học được bài này. Muốn khóa lại thì báo Admin.</p>
    </ConfirmDialog>
  );
}
