import { useParams } from 'react-router-dom';
import { Alert } from '../../components/alert.jsx';
import { ButtonLink } from '../../components/button.jsx';
import { PageHeader } from '../../components/page-header.jsx';
import { Section } from '../../components/section.jsx';
import { QueryView } from '../../components/states.jsx';
import { AnswerReview, AttemptSummary } from '../../features/quiz/components/attempt-review.jsx';
import { useAttempt } from '../../features/quiz/hooks/use-quiz.js';
import styles from './student-pages.module.css';
import { t } from '../../i18n/i18n.js';

export function AttemptPage() {
  const { attemptId } = useParams();
  const query = useAttempt(attemptId);
  return (
    <QueryView query={query} errorAction={<ButtonLink to="/student">{t('Về trang chủ')}</ButtonLink>}>
      {(attempt) => (
        <div className={styles.narrow}>
          <PageHeader title={t('Kết quả ôn tập')} backTo={`/student/lessons/${attempt.lessonId}`} backLabel={t('Về bài học')} />
          <div className={styles.stack}>
            <AttemptSummary attempt={attempt} />
            {attempt.lessonCompleted && <Alert tone="success">{t('Em đã hoàn thành bài học này!')}</Alert>}
            <div className={styles.actions}>
              <ButtonLink variant="primary" size="large" to={`/student/lessons/${attempt.lessonId}/quiz`}>
                {t('Làm lại')}
              </ButtonLink>
              <ButtonLink size="large" to={`/student/lessons/${attempt.lessonId}/attempts`}>
                {t('Các lượt đã làm')}
              </ButtonLink>
            </div>
          </div>
          <div className={styles.lessonEnd}>
            <Section title={t('Bài làm của em')}>
              <AnswerReview attempt={attempt} who={t('Em')} />
            </Section>
          </div>
        </div>
      )}
    </QueryView>
  );
}
