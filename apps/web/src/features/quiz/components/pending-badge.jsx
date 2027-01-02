import { Clock } from 'lucide-react';
import { Badge } from '../../../components/badge.jsx';
import { formatScore } from '../../../utils/format.js';
import styles from './attempt-review.module.css';

export function PendingBadge({ attempt }) {
  return attempt?.pendingCount > 0 ? <Badge icon={Clock}>Chờ chấm</Badge> : null;
}

export function AttemptScore({ attempt }) {
  return (
    <span className={styles.scoreLine}>
      {formatScore(attempt)}
      <PendingBadge attempt={attempt} />
    </span>
  );
}
