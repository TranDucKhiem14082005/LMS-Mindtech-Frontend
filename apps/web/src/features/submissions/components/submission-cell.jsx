import { Button } from '../../../components/button.jsx';
import { SubmissionBadge } from './submission-badge.jsx';
import styles from './submissions.module.css';

export function SubmissionCell({ submission, hasSubmission = true, label, onOpen }) {
  if (!submission) return hasSubmission ? <SubmissionBadge /> : 'Không yêu cầu';
  return (
    <div className={styles.cell}>
      <SubmissionBadge submission={submission} />
      <Button onClick={onOpen} aria-label={label}>
        Xem bài
      </Button>
    </div>
  );
}
