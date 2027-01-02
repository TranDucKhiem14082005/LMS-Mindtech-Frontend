import { Badge } from '../../../components/badge.jsx';
import { SUBMISSION_STATUS } from '../submission-rules.js';

export function SubmissionBadge({ submission }) {
  if (!submission) return <Badge>Chưa nộp</Badge>;
  const { label, tone, icon } = SUBMISSION_STATUS[submission.status];
  return (
    <Badge tone={tone} icon={icon}>
      {label}
    </Badge>
  );
}
