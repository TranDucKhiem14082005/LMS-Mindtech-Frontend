import { formatDateTime } from '../../../utils/format.js';
import { SubmissionAnswers } from './submission-answers.jsx';
import { SubmissionBadge } from './submission-badge.jsx';
import styles from './submissions.module.css';

export function SubmissionComment({ submission: { comment, reviewedBy, reviewedAt } }) {
  if (!reviewedAt) return null;
  return (
    <div className={styles.comment}>
      <p className={styles.detail}>{`${reviewedBy?.fullName ?? 'Giáo viên'} đánh giá ${formatDateTime(reviewedAt)}`}</p>
      <p className={styles.commentText}>{comment || 'Không có nhận xét.'}</p>
    </div>
  );
}

export function SubmissionHistory({ submissions }) {
  return (
    <ul className={styles.history}>
      {submissions.map((submission) => (
        <li key={submission.id}>
          <details className={styles.past}>
            <summary>
              Nộp {formatDateTime(submission.submittedAt)} <SubmissionBadge submission={submission} />
            </summary>
            <SubmissionComment submission={submission} />
            <SubmissionAnswers answers={submission.answers} />
          </details>
        </li>
      ))}
    </ul>
  );
}
