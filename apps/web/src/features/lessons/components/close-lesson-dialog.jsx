import { ConfirmDialog } from '../../../components/dialog.jsx';
import { useApiMutation } from '../../../hooks/use-api-mutation.js';
import { rich, t } from '../../../i18n/i18n.js';
import { classTitle } from '../../../utils/labels.js';
import { CLASS_QUERIES } from '../../classes/invalidate.js';
import { closeLesson } from '../api/lessons-api.js';

export function CloseLessonDialog({ lesson, courseClass, onClose }) {
  const mutation = useApiMutation(() => closeLesson(courseClass.id, lesson.id), {
    invalidate: [...CLASS_QUERIES, 'lesson-history'],
    toastError: false,
    successMessage: t('Đã khóa bài "{lesson}" của {name}.', { lesson: lesson.title, name: classTitle(courseClass.name) }),
    onSuccess: onClose,
  });

  return (
    <ConfirmDialog title={t('Khóa lại bài học?')} confirmLabel={t('Khóa bài')} danger busy={mutation.isPending} error={mutation.error} onConfirm={() => mutation.mutate()} onClose={onClose}>
      <p>
        {rich('{students} của {name} sẽ bị chặn khỏi bài {lesson} ngay, kể cả em đang học hoặc đang làm ôn tập.', {
          students: courseClass.studentCount === undefined ? t('Học sinh', { context: 'many' }) : t('{count} học sinh', { count: courseClass.studentCount }),
          name: <strong>{classTitle(courseClass.name)}</strong>,
          lesson: <strong>{lesson.title}</strong>,
        })}
      </p>
      <p>{t('Các lớp khác không bị ảnh hưởng. Tiến trình và các lượt làm bài được giữ nguyên, Admin hoặc giáo viên của lớp mở lại được bài khi cần.')}</p>
    </ConfirmDialog>
  );
}
