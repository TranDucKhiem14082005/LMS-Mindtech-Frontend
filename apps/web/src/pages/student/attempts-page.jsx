import { useParams } from 'react-router-dom';
import { ButtonLink } from '../../components/button.jsx';
import { PageHeader } from '../../components/page-header.jsx';
import { EmptyState, QueryView } from '../../components/states.jsx';
import { useLesson } from '../../features/lessons/hooks/use-lessons.js';
import { useAttempts } from '../../features/quiz/hooks/use-quiz.js';
import { AttemptList } from './attempt-list.jsx';
import { t } from '../../i18n/i18n.js';

export function AttemptsPage() {
  const { lessonId } = useParams();
  const lesson = useLesson(lessonId);
  const query = useAttempts(lessonId);
  const quizLink = (
    <ButtonLink variant="primary" size="large" to={`/student/lessons/${lessonId}/quiz`}>
      {t('Làm ôn tập')}
    </ButtonLink>
  );
  return (
    <QueryView query={lesson.error?.status === 403 ? lesson : query} errorAction={<ButtonLink to="/student/courses">{t('Về khóa học của em')}</ButtonLink>}>
      {(attempts) => (
        <>
          <PageHeader title={t('Các lượt đã làm')} backTo={`/student/lessons/${lessonId}`} backLabel={lesson.data?.title ?? t('Bài học')}>
            {attempts.length > 0 && quizLink}
          </PageHeader>
          {attempts.length === 0 ? (
            <EmptyState title={t('Em chưa làm ôn tập bài này')} action={quizLink} />
          ) : (
            <AttemptList attempts={attempts} />
          )}
        </>
      )}
    </QueryView>
  );
}
