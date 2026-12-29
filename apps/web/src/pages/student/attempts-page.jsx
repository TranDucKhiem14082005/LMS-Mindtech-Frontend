import { useParams } from 'react-router-dom';
import { ButtonLink } from '../../components/button.jsx';
import { PageHeader } from '../../components/page-header.jsx';
import { EmptyState, QueryView } from '../../components/states.jsx';
import { useLesson } from '../../features/lessons/hooks/use-lessons.js';
import { useAttempts } from '../../features/quiz/hooks/use-quiz.js';
import { formatDateTime } from '../../utils/format.js';
import styles from './student-pages.module.css';

export function AttemptsPage() {
  const { lessonId } = useParams();
  const lesson = useLesson(lessonId);
  const query = useAttempts(lessonId);
  const quizLink = (
    <ButtonLink variant="primary" size="large" to={`/student/lessons/${lessonId}/quiz`}>
      Làm ôn tập
    </ButtonLink>
  );
  return (
    <QueryView query={lesson.error?.status === 403 ? lesson : query} errorAction={<ButtonLink to="/student/courses">Về khóa học của em</ButtonLink>}>
      {(attempts) => (
        <>
          <PageHeader title="Các lượt đã làm" backTo={`/student/lessons/${lessonId}`} backLabel={lesson.data?.title ?? 'Bài học'}>
            {attempts.length > 0 && quizLink}
          </PageHeader>
          {attempts.length === 0 ? (
            <EmptyState title="Em chưa làm ôn tập bài này" action={quizLink} />
          ) : (
            <ol className={styles.results}>
              {attempts.map((attempt, index) => (
                <li key={attempt.id} className={styles.result}>
                  <div className={styles.resultMain}>
                    <strong>Lượt {attempts.length - index}</strong>
                    <p className={styles.muted}>{formatDateTime(attempt.submittedAt)}</p>
                  </div>
                  <span>
                    Đúng {attempt.correctCount}/{attempt.totalCount} câu
                  </span>
                  <span className={styles.score}>
                    {attempt.score}/{attempt.maxScore} điểm
                  </span>
                  <ButtonLink to={`/student/attempts/${attempt.id}`} aria-label={`Xem lượt ${attempts.length - index}`}>
                    Xem
                  </ButtonLink>
                </li>
              ))}
            </ol>
          )}
        </>
      )}
    </QueryView>
  );
}
