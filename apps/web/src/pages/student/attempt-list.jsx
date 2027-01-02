import { ButtonLink } from '../../components/button.jsx';
import { PendingBadge } from '../../features/quiz/components/pending-badge.jsx';
import { formatDateTime } from '../../utils/format.js';
import styles from './student-pages.module.css';

export function AttemptList({ attempts }) {
  return (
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
          <PendingBadge attempt={attempt} />
          <ButtonLink to={`/student/attempts/${attempt.id}`} aria-label={`Xem lượt ${attempts.length - index}`}>
            Xem
          </ButtonLink>
        </li>
      ))}
    </ol>
  );
}
