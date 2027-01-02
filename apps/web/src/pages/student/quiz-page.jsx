import { useParams } from 'react-router-dom';
import { ButtonLink } from '../../components/button.jsx';
import { PageHeader } from '../../components/page-header.jsx';
import { EmptyState, Loading, QueryView } from '../../components/states.jsx';
import { QuizForm } from '../../features/quiz/components/quiz-form.jsx';
import { useQuiz } from '../../features/quiz/hooks/use-quiz.js';
import styles from './student-pages.module.css';
import { t } from '../../i18n/i18n.js';

export function QuizPage() {
  const { lessonId } = useParams();
  const query = useQuiz(lessonId);
  const backToLesson = <ButtonLink to={`/student/lessons/${lessonId}`}>{t('Về bài học')}</ButtonLink>;

  return (
    <QueryView query={query} errorAction={<ButtonLink to="/student/courses">{t('Về khóa học của em')}</ButtonLink>}>
      {(quiz) => (
        <div className={styles.narrow}>
          <PageHeader title={t('Ôn tập')} documentTitle={t('Ôn tập: {lessonTitle}', { lessonTitle: quiz.lessonTitle })} backTo={`/student/lessons/${lessonId}`} backLabel={quiz.lessonTitle} />
          {quiz.questions.length === 0 ? (
            <EmptyState title={t('Bài này không có câu hỏi ôn tập')} action={backToLesson} />
          ) : query.isRefetching ? (
            <Loading />
          ) : (
            <QuizForm key={query.dataUpdatedAt} quiz={quiz} onReload={() => query.refetch()} />
          )}
        </div>
      )}
    </QueryView>
  );
}
