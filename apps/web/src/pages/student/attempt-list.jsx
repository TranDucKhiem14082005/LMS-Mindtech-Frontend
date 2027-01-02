import { ButtonLink } from '../../components/button.jsx';
import { PendingBadge } from '../../features/quiz/components/pending-badge.jsx';
import { t } from '../../i18n/i18n.js';
import { formatDateTime } from '../../utils/format.js';
import styles from './student-pages.module.css';

export function AttemptList({ attempts }) {
  return (
    <ol className={styles.results}>
      {attempts.map((attempt, index) => (
        <li key={attempt.id} className={styles.result}>
          <div className={styles.resultMain}>
            <strong>{t('Lượt {count}', { count: attempts.length - index })}</strong>
            <p className={styles.muted}>{formatDateTime(attempt.submittedAt)}</p>
          </div>
          <span>
            {t('Đúng {correctCount}/{totalCount} câu', { correctCount: attempt.correctCount, totalCount: attempt.totalCount })}
          </span>
          <span className={styles.score}>
            {t('{score}/{maxScore} điểm', { score: attempt.score, maxScore: attempt.maxScore })}
          </span>
          <PendingBadge attempt={attempt} />
          <ButtonLink to={`/student/attempts/${attempt.id}`} aria-label={t('Xem lượt {count}', { count: attempts.length - index })}>
            {t('Xem')}
          </ButtonLink>
        </li>
      ))}
    </ol>
  );
}
