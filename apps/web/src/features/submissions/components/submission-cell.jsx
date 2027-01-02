import { Button } from '../../../components/button.jsx';
import { SubmissionBadge } from './submission-badge.jsx';
import styles from './submissions.module.css';
import { t } from '../../../i18n/i18n.js';

export function SubmissionCell({ submission, hasSubmission = true, label, onOpen }) {
  if (!submission) return hasSubmission ? <SubmissionBadge /> : t('Không yêu cầu');
  return (
    <div className={styles.cell}>
      <SubmissionBadge submission={submission} />
      <Button onClick={onOpen} aria-label={label}>
        {t('Xem bài')}
      </Button>
    </div>
  );
}
