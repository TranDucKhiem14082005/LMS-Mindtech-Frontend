import { useParams } from 'react-router-dom';
import { Alert } from '../../components/alert.jsx';
import { ButtonLink } from '../../components/button.jsx';
import { PageHeader } from '../../components/page-header.jsx';
import { Section } from '../../components/section.jsx';
import { QueryView } from '../../components/states.jsx';
import { AnswerReview, AttemptSummary } from '../../features/quiz/components/attempt-review.jsx';
import { useAttempt } from '../../features/quiz/hooks/use-quiz.js';
import styles from './student-pages.module.css';

export function AttemptPage() {
  const { attemptId } = useParams();
  const query = useAttempt(attemptId);
  return (
    <QueryView query={query} errorAction={<ButtonLink to="/student">Về trang chủ</ButtonLink>}>
      {(attempt) => (
        <div className={styles.narrow}>
          <PageHeader title="Kết quả ôn tập" backTo={`/student/lessons/${attempt.lessonId}`} backLabel="Về bài học" />
          <div className={styles.stack}>
            <AttemptSummary attempt={attempt} />
            {attempt.lessonCompleted && <Alert tone="success">Em đã hoàn thành bài học này!</Alert>}
            <div className={styles.actions}>
              <ButtonLink variant="primary" size="large" to={`/student/lessons/${attempt.lessonId}/quiz`}>
                Làm lại
              </ButtonLink>
              <ButtonLink size="large" to={`/student/lessons/${attempt.lessonId}/attempts`}>
                Các lượt đã làm
              </ButtonLink>
            </div>
          </div>
          <div className={styles.lessonEnd}>
            <Section title="Bài làm của em">
              <AnswerReview answers={attempt.answers} selectedLabel="Em chọn" />
            </Section>
          </div>
        </div>
      )}
    </QueryView>
  );
}
