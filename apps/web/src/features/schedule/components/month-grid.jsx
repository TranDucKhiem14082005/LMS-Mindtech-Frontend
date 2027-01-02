import { useEffect, useRef } from 'react';
import { t } from '../../../i18n/i18n.js';
import { cx } from '../../../utils/class-names.js';
import { addDays, dayNumber, formatFullDay, formatMonth, monthOf, monthWeeks, WEEKDAYS, WEEKDAYS_SHORT } from '../calendar-dates.js';
import { SESSION_STATUS } from '../session-status.js';
import styles from './month-grid.module.css';

const MAX_CHIPS = 3;
const STEPS = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };

function dayLabel(day, sessions) {
  const studied = sessions.filter(({ status }) => status !== 'cancelled').length;
  const cancelled = sessions.length - studied;
  return [formatFullDay(day), studied ? t('{studied} buổi', { studied }) : !cancelled && t('không có buổi'), cancelled > 0 && t('{cancelled} buổi nghỉ', { cancelled })].filter(Boolean).join(', ');
}

function Chip({ session, name }) {
  const { icon: Icon } = SESSION_STATUS[session.status];
  return (
    <span className={cx(styles.chip, styles[session.status])}>
      <span className={styles.chipText}>
        {Icon && <Icon size={14} aria-hidden="true" />}
        <strong>{session.startTime}</strong> <span className={styles.chipName}>{name}</span>
      </span>
    </span>
  );
}

export function MonthGrid({ date, today, sessionsOf, nameOf, onSelect }) {
  const ref = useRef(null);
  const shouldFocus = useRef(false);

  useEffect(() => {
    if (shouldFocus.current) ref.current.querySelector(`[data-day="${date}"]`)?.focus();
    shouldFocus.current = false;
  }, [date]);

  const onKeyDown = (event) => {
    const step = STEPS[event.key];
    if (!step) return;
    event.preventDefault();
    shouldFocus.current = true;
    onSelect(addDays(date, step));
  };

  return (
    <table ref={ref} role="grid" aria-label={t('Lịch {date}', { date: formatMonth(date).toLowerCase() })} className={styles.grid} onKeyDown={onKeyDown}>
      <thead>
        <tr>
          {WEEKDAYS.map((name, index) => (
            <th key={name} scope="col" abbr={name}>
              {WEEKDAYS_SHORT[index]}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {monthWeeks(date).map((week) => (
          <tr key={week[0]}>
            {week.map((day) => {
              const sessions = sessionsOf(day);
              const hidden = sessions.length - MAX_CHIPS;
              return (
                <td key={day} aria-selected={day === date}>
                  <button
                    type="button"
                    data-day={day}
                    tabIndex={day === date ? 0 : -1}
                    aria-label={dayLabel(day, sessions)}
                    aria-current={day === today ? 'date' : undefined}
                    className={cx(styles.day, monthOf(day) !== monthOf(date) && styles.outside, day === date && styles.selected)}
                    onClick={() => onSelect(day)}
                  >
                    <span className={cx(styles.number, day === today && styles.today)}>{dayNumber(day)}</span>
                    <span className={styles.chips}>
                      {sessions.slice(0, MAX_CHIPS).map((session) => (
                        <Chip key={session.id} session={session} name={nameOf(session)} />
                      ))}
                    </span>
                    {hidden > 0 && <span className={styles.more}>+{hidden}</span>}
                  </button>
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
