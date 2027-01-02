import { ConfirmDialog } from '../../../components/dialog.jsx';
import { useApiMutation } from '../../../hooks/use-api-mutation.js';
import { rich, t } from '../../../i18n/i18n.js';
import { useClass } from '../../classes/hooks/use-classes.js';
import { CLASS_QUERIES } from '../../classes/invalidate.js';
import { openLesson } from '../api/lessons-api.js';

export function OpenLessonDialog({ lesson, courseClass, onClose }) {
  const detail = useClass(courseClass.id).data;
  const mutation = useApiMutation(() => openLesson(courseClass.id, lesson.id), {
    invalidate: [...CLASS_QUERIES, 'lesson-history'],
    toastError: false,
    successMessage: t('Đã mở bài "{lesson}" cho {name}.', { lesson: lesson.title, name: courseClass.name }),
    onSuccess: onClose,
  });

  return (
    <ConfirmDialog title={t('Mở bài học?')} confirmLabel={t('Mở bài')} busy={mutation.isPending} error={mutation.error} onConfirm={() => mutation.mutate()} onClose={onClose}>
      <p>
        {rich('Bài {lesson} sẽ mở cho {students} của {name}', {
          lesson: <strong>{lesson.title}</strong>,
          students: detail ? <strong>{t('{count} học sinh', { count: detail.studentCount })}</strong> : t('mọi học sinh'),
          name: <strong>{courseClass.name}</strong>,
        })}
        {detail && t(', khóa {name}', { name: detail.course.name })}.
      </p>
      <p>{t('Các lớp khác không thay đổi. Học sinh vào lớp sau này cũng học được bài này. Muốn khóa lại thì báo Admin.')}</p>
    </ConfirmDialog>
  );
}
