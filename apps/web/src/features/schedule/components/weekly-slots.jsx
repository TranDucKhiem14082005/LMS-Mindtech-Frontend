import { formatTimes, WEEKDAYS } from '../calendar-dates.js';
import styles from './weekly-slots.module.css';

export function WeeklySlots({ slots, emptyText }) {
  if (slots.length === 0) return <p className={styles.empty}>{emptyText}</p>;
  return (
    <ul className={styles.slots}>
      {slots.map((slot) => (
        <li key={`${slot.weekday} ${slot.startTime}`}>
          <strong>{WEEKDAYS[slot.weekday - 1]}</strong>
          <span>{formatTimes(slot)}</span>
        </li>
      ))}
    </ul>
  );
}
