import { Link } from 'react-router-dom';
import { Badge } from '../../../components/badge.jsx';
import { t } from '../../../i18n/i18n.js';
import { cx } from '../../../utils/class-names.js';
import { formatFullDay } from '../calendar-dates.js';
import { SESSION_STATUS } from '../session-status.js';
import styles from './session-list.module.css';

function SessionItem({ session, describe, renderActions }) {
  const { title, to, lines } = describe(session);
  const { status, startTime, endTime, originalDate, originalStartTime, note } = session;
  const { label, tone, icon } = SESSION_STATUS[status];
  return (
    <li className={cx(styles.item, styles[status])}>
      <p className={styles.time}>
        <strong>{startTime}</strong>
        <span className="sr-only"> {t('đến')} </span>
        <span>{endTime}</span>
      </p>
      <div className={styles.body}>
        <p className={styles.title}>
          {to ? <Link to={to}>{title}</Link> : <strong>{title}</strong>}
          {status !== 'scheduled' && (
            <Badge tone={tone} icon={icon}>
              {label}
            </Badge>
          )}
        </p>
        {lines.filter(Boolean).map((line) => (
          <p key={line} className={styles.line}>
            {line}
          </p>
        ))}
        {status === 'moved' && (
          <p className={styles.line}>
            {t('Lịch cũ: {originalDate}, {originalStartTime}', { originalDate: formatFullDay(originalDate), originalStartTime })}
          </p>
        )}
        {note && <p className={styles.note}>{note}</p>}
      </div>
      {renderActions?.(session)}
    </li>
  );
}

export function SessionList({ sessions, describe, renderActions }) {
  return (
    <ul className={styles.list}>
      {sessions.map((session) => (
        <SessionItem key={session.id} session={session} describe={describe} renderActions={renderActions} />
      ))}
    </ul>
  );
}
