import { CalendarDays } from 'lucide-react';
import { ButtonLink } from '../../../components/button.jsx';
import { t } from '../../../i18n/i18n.js';
import { addDays, formatRelativeDay, formatTimes, vietnamNow } from '../calendar-dates.js';
import { useCalendar } from '../hooks/use-schedule.js';
import styles from './next-session.module.css';

const DAYS_AHEAD = 30;

export function NextSession({ describe, to, linkText }) {
  const now = vietnamNow();
  const { data } = useCalendar({ from: now.day, to: addDays(now.day, DAYS_AHEAD) });
  const next = data?.find(({ date, endTime, status }) => status !== 'cancelled' && (date > now.day || endTime > now.time));
  if (!next) return null;
  const { title, lines } = describe(next);
  const isNow = next.date === now.day && next.startTime <= now.time;
  return (
    <section className={styles.card} aria-label={t('Buổi sắp tới')}>
      <span className={styles.icon}>
        <CalendarDays size={28} aria-hidden="true" />
      </span>
      <div className={styles.body}>
        <p className={styles.label}>{isNow ? t('Đang diễn ra') : t('Buổi sắp tới')}</p>
        <p className={styles.when}>
          {formatRelativeDay(next.date, now.day)}, {formatTimes(next)}
        </p>
        <p>{[title, ...lines].filter(Boolean).join(' - ')}</p>
      </div>
      {to && (
        <ButtonLink to={to} className={styles.action}>
          {linkText}
        </ButtonLink>
      )}
    </section>
  );
}
