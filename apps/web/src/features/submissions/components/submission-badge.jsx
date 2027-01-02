import { Badge } from '../../../components/badge.jsx';
import { t } from '../../../i18n/i18n.js';
import { SUBMISSION_STATUS } from '../submission-rules.js';

export function SubmissionBadge({ submission }) {
  if (!submission) return <Badge>{t('Chưa nộp')}</Badge>;
  const { label, tone, icon } = SUBMISSION_STATUS[submission.status];
  return (
    <Badge tone={tone} icon={icon}>
      {label}
    </Badge>
  );
}
