import { ButtonLink } from '../../../components/button.jsx';
import { EmptyState, QueryView } from '../../../components/states.jsx';
import { t } from '../../../i18n/i18n.js';
import { useLessonStats } from '../../progress/hooks/use-progress.js';
import { useLessons } from '../hooks/use-lessons.js';
import { LessonOpenList } from './lesson-open-list.jsx';

export function LessonOpenView({ courseId, courseClass, classes, emptyAction }) {
  const query = useLessons(courseId, courseClass?.id);
  const stats = useLessonStats(courseId, courseClass?.id).data;
  return (
    <QueryView
      query={query}
      isEmpty={(lessons) => lessons.length === 0}
      empty={
        <EmptyState title={t('Lộ trình chưa có bài học')} action={emptyAction ?? <ButtonLink to={`/admin/courses/${courseId}?tab=lessons`}>{t('Soạn lộ trình của khóa')}</ButtonLink>}>
          {t('Lộ trình dùng chung cho mọi lớp của khóa.')}
        </EmptyState>
      }
    >
      {(lessons) => <LessonOpenList key={`${courseId} ${courseClass?.id}`} courseId={courseId} lessons={lessons} stats={stats} courseClass={courseClass} classes={classes} />}
    </QueryView>
  );
}
